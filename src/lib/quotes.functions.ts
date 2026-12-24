import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const PHONE_PATTERN = /^[+()\d\s.-]{7,20}$/;

const quoteSchema = z.object({
  customer_name: z.string().trim().min(1, "Name is required").max(120),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(255),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine((v) => v === "" || PHONE_PATTERN.test(v), "Enter a valid phone number")
    .optional(),
  product_id: z.string().uuid().optional(),
  product_name: z.string().trim().max(200).optional().or(z.literal("")),
  category: z.string().trim().max(120).optional().or(z.literal("")),
  quantity: z.number().positive("Quantity must be greater than 0").max(10_000_000).optional(),
  dimensions: z.string().trim().max(200).optional().or(z.literal("")),
  delivery_location: z.string().trim().max(200).optional().or(z.literal("")),
  urgency: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  /** Signed token from getQuoteFormToken(), proves the form was opened. */
  form_token: z.string().min(1).max(200),
  /** Honeypot. Hidden from people, so a non-empty value means a bot. */
  hp_company_url: z.string().max(500).optional(),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

/** Public: issue a signed token when the quote form is opened. */
export const getQuoteFormToken = createServerFn({ method: "POST" }).handler(async () => {
  const { issueFormToken } = await import("@/lib/public-form-guard.server");
  return { token: await issueFormToken() };
});

/** Public: submit a quote request from the marketing site. */
export const submitQuote = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => quoteSchema.parse(data))
  .handler(async ({ data }) => {
    const guard = await import("@/lib/public-form-guard.server");
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const header = (name: string) => getRequestHeader(name) ?? undefined;
    const ip = guard.pickClientIp(header);
    const block = (err: InstanceType<typeof guard.FormGuardError>) => {
      console.warn(`[quote-guard] blocked: ${err.reason}`);
      return err;
    };

    try {
      guard.assertSameOrigin(header);
      guard.enforceIpLimit(
        "quote",
        ip,
        guard.GUARD_LIMITS.ipMaxPerWindow,
        guard.GUARD_LIMITS.ipMaxPerDay,
      );

      // Honeypot: pretend it worked so the bot learns nothing, store nothing.
      if (data.hp_company_url && data.hp_company_url.trim() !== "") {
        console.warn("[quote-guard] honeypot tripped");
        return { success: true, quote_number: null } as const;
      }

      await guard.verifyFormToken(data.form_token);
      guard.assertNotSpam({
        name: data.customer_name,
        company: data.company,
        notes: data.notes,
      });
    } catch (err) {
      if (err instanceof guard.FormGuardError) throw block(err);
      throw err;
    }

    const clean = guard.stripControlChars;
    const { supabaseAdmin } = await import("@/lib/supabase/client.server");
    const now = Date.now();
    const since = (ms: number) => new Date(now - ms).toISOString();
    const count = async (build: (q: ReturnType<typeof base>) => ReturnType<typeof base>) => {
      const { count: n, error } = await build(base());
      if (error) throw new Error("Your quote request could not be sent. Please try again.");
      return n ?? 0;
    };
    const base = () => supabaseAdmin.from("quotes").select("id", { count: "exact", head: true });

    // Database-backed limits (hold across serverless instances).
    try {
      if (
        (await count((q) => q.gte("created_at", since(3_600_000)))) >=
          guard.GUARD_LIMITS.globalMaxPerHour ||
        (await count((q) => q.gte("created_at", since(24 * 3_600_000)))) >=
          guard.GUARD_LIMITS.globalMaxPerDay
      ) {
        throw block(
          new guard.FormGuardError(
            "We are receiving a high number of requests right now. Please contact us by phone or WhatsApp.",
            "global_limit",
          ),
        );
      }
      if (
        (await count((q) => q.eq("email", data.email).gte("created_at", since(3_600_000)))) >=
        guard.GUARD_LIMITS.emailMaxPerHour
      ) {
        throw block(
          new guard.FormGuardError(
            "We have already received several requests from this email address. Our team will be in touch soon.",
            "email_limit",
          ),
        );
      }
    } catch (err) {
      if (err instanceof guard.FormGuardError) throw err;
      console.error("[submitQuote] limit check failed", err);
      throw new Error("Your quote request could not be sent. Please try again.");
    }

    // Link the quote to a product only if it really exists, so a stale or
    // tampered id can never make the insert fail on the foreign key.
    let productId: string | null = null;
    if (data.product_id) {
      const { data: found } = await supabaseAdmin
        .from("products")
        .select("id")
        .eq("id", data.product_id)
        .maybeSingle();
      productId = found?.id ?? null;
    }

    // Repeated submission of the same request: return the original, store nothing new.
    if (productId) {
      const { data: existing } = await supabaseAdmin
        .from("quotes")
        .select("quote_number")
        .eq("email", data.email)
        .eq("product_id", productId)
        .gte("created_at", since(guard.GUARD_LIMITS.duplicateWindowMs))
        .order("created_at", { ascending: false })
        .limit(1);
      if (existing && existing.length > 0) {
        return { success: true, quote_number: existing[0].quote_number } as const;
      }
    }

    const { data: inserted, error } = await supabaseAdmin
      .from("quotes")
      .insert({
        customer_name: clean(data.customer_name),
        company: clean(data.company || "") || null,
        email: data.email,
        phone: data.phone ? clean(data.phone) : null,
        product_id: productId,
        product_name: clean(data.product_name || "") || null,
        category: clean(data.category || "") || null,
        quantity: data.quantity ?? null,
        dimensions: clean(data.dimensions || "") || null,
        delivery_location: clean(data.delivery_location || "") || null,
        urgency: data.urgency,
        notes: clean(data.notes || "") || null,
      })
      .select("quote_number")
      .single();
    if (error) {
      console.error("[submitQuote]", error);
      throw new Error("Your quote request could not be sent. Please try again.");
    }
    // Best-effort notification for admins
    await supabaseAdmin.from("notifications").insert({
      title: "New quote request",
      body: `${clean(data.customer_name)} requested a quote (${inserted.quote_number}).`,
      type: "quote",
      link: "/admin/quotes",
    });
    await supabaseAdmin.from("activity_log").insert({
      actor_name: clean(data.customer_name),
      action: "quote_received",
      entity_type: "quote",
      entity_id: inserted.quote_number,
      description: `Quote ${inserted.quote_number} received from ${clean(data.customer_name)}`,
    });
    return { success: true, quote_number: inserted.quote_number } as const;
  });
