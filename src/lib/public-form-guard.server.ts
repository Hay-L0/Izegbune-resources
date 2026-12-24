/**
 * Server-only abuse protection for the public forms (quote request first).
 *
 * Layers, cheapest first:
 *  1. Same-origin check          - browsers only; blocks cross-site form posts.
 *  2. Per-IP rate limit          - in memory (per server instance, see note).
 *  3. Honeypot field             - invisible to people, filled by simple bots.
 *  4. Signed, time-limited token - issued when the form opens; rejects scripts
 *                                  that post instantly or never loaded the form.
 *  5. Content checks             - link spam, markup, control characters.
 *  6. Database-backed limits     - per email, duplicate request, global flood
 *                                  ceiling. These count rows in `quotes`, so
 *                                  they hold across serverless instances.
 *
 * NOTE: layer 2 lives in process memory. On serverless hosting each instance
 * has its own counters, so it is a speed bump, not a guarantee. For hard
 * per-IP limits add the host's firewall/edge rate limiting (Vercel Firewall,
 * Cloudflare). Layer 6 is the cross-instance backstop.
 */

export const GUARD_LIMITS = {
  ipWindowMs: 10 * 60_000,
  ipMaxPerWindow: 5,
  ipMaxPerDay: 20,
  emailMaxPerHour: 3,
  duplicateWindowMs: 24 * 3_600_000,
  globalMaxPerHour: 60,
  globalMaxPerDay: 300,
  minFillMs: 4_000,
  maxTokenAgeMs: 3 * 3_600_000,
} as const;

export class FormGuardError extends Error {
  constructor(
    message: string,
    readonly reason: string,
  ) {
    super(message);
    this.name = "FormGuardError";
  }
}

/* ----------------------------- helpers ----------------------------- */

const encoder = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

let ephemeralSecret: string | undefined;
function secretMaterial(): string {
  const explicit = process.env.QUOTE_FORM_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  const derived = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (derived) return `izems-form-guard:${derived}`;
  // Local development without any secret: tokens simply stop working on restart.
  ephemeralSecret ??= toHex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  return ephemeralSecret;
}

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secretMaterial()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/* ------------------------------ tokens ----------------------------- */

/** Issue a signed token stating when the form was opened. */
export async function issueFormToken(now = Date.now()): Promise<string> {
  const nonce = toHex(crypto.getRandomValues(new Uint8Array(8)).buffer);
  const body = `${now}.${nonce}`;
  return `${body}.${await hmac(`quote:${body}`)}`;
}

/** Throws unless the token is genuine, not too fresh, and not expired. */
export async function verifyFormToken(token: string | undefined, now = Date.now()): Promise<void> {
  const fail = () =>
    new FormGuardError(
      "Your form session expired. Please close this window, reload the page and try again.",
      "bad_token",
    );
  if (!token) throw fail();
  const parts = token.split(".");
  if (parts.length !== 3) throw fail();
  const [issued, nonce, sig] = parts;
  if (!/^\d{10,15}$/.test(issued) || !/^[0-9a-f]{16}$/.test(nonce)) throw fail();
  const expected = await hmac(`quote:${issued}.${nonce}`);
  if (!safeEqual(expected, sig)) throw fail();
  const age = now - Number(issued);
  if (age > GUARD_LIMITS.maxTokenAgeMs) throw fail();
  if (age < GUARD_LIMITS.minFillMs) {
    throw new FormGuardError(
      "That was very quick. Please check your details and try again in a moment.",
      "too_fast",
    );
  }
}

/* --------------------------- rate limiting -------------------------- */

const hits = new Map<string, number[]>();
let lastSweep = 0;

/** Sliding window. Returns false once `max` hits happened inside `windowMs`. */
export function allow(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, list] of hits) {
      if (!list.length || now - list[list.length - 1] > 24 * 3_600_000) hits.delete(k);
    }
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

/** Test helper. */
export function resetRateLimits(): void {
  hits.clear();
}

const TOO_MANY =
  "Too many requests. Please wait a few minutes and try again, or contact us by phone or WhatsApp.";

export function enforceIpLimit(
  bucket: string,
  ip: string,
  perWindow: number,
  perDay: number,
): void {
  const ok =
    allow(`${bucket}:ip10m:${ip}`, perWindow, GUARD_LIMITS.ipWindowMs) &&
    allow(`${bucket}:ipday:${ip}`, perDay, 24 * 3_600_000);
  if (!ok) throw new FormGuardError(TOO_MANY, "ip_rate_limit");
}

/* ------------------------- request inspection ----------------------- */

/** Best available client address. Platform headers are trusted before XFF. */
export function pickClientIp(get: (name: string) => string | undefined): string {
  const direct = get("cf-connecting-ip") || get("x-vercel-forwarded-for") || get("x-real-ip");
  if (direct) return direct.split(",")[0].trim();
  const xff = get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return "unknown";
}

/** Reject browser requests that come from a different site. */
export function assertSameOrigin(get: (name: string) => string | undefined): void {
  const origin = get("origin");
  if (!origin) return; // non-browser clients are handled by the other layers
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new FormGuardError("Request rejected.", "bad_origin");
  }
  const host = (get("x-forwarded-host") || get("host") || "").split(",")[0].trim();
  if (host && originHost !== host) throw new FormGuardError("Request rejected.", "bad_origin");
}

/* ----------------------------- content ------------------------------ */

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHARS, "");
}

const URL_PATTERN = /(https?:\/\/|www\.)\S+/gi;

/** Throws for markup in short fields and for link-stuffed free text. */
export function assertNotSpam(fields: { name: string; company?: string; notes?: string }): void {
  const spam = () =>
    new FormGuardError(
      "Your message could not be accepted. Please remove links or markup and try again.",
      "content",
    );
  for (const short of [fields.name, fields.company ?? ""]) {
    if (/[<>]/.test(short) || /(https?:\/\/|www\.)/i.test(short)) throw spam();
  }
  const notes = fields.notes ?? "";
  if (/<\s*\/?\s*(a|script|iframe|img|svg|style)\b/i.test(notes)) throw spam();
  if ((notes.match(URL_PATTERN) ?? []).length > 1) throw spam();
}
