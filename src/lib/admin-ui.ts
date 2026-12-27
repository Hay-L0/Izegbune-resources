import { supabase } from "@/lib/supabase/client";

/** Format a number as Nigerian Naira. */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Short readable date. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Title-case an enum / snake value for display. */
export function humanize(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Escape untrusted text before interpolating into print templates. */
export function escapeHtml(value: string | number | null | undefined): string {
  if (value == null) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Tailwind class map for badge tones backed by semantic CSS variables. */
export const toneClass: Record<string, string> = {
  neutral: "border border-border bg-muted text-muted-foreground",
  info: "border border-info-border bg-info-surface text-info-foreground",
  warning: "border border-warning-border bg-warning-surface text-warning-foreground",
  success: "border border-success-border bg-success-surface text-success-foreground",
  danger: "border border-danger-border bg-danger-surface text-danger-foreground",
  purple: "border border-violet-border bg-violet-surface text-violet-foreground",
};

export type Tone = keyof typeof toneClass;

/** Neutralize spreadsheet formula prefixes and properly quote CSV fields. */
function escapeCsvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Download an array of records as a CSV file (opens cleanly in Excel). */
export function exportCsv(
  filename: string,
  rows: Record<string, unknown>[],
): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(",")),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Print HTML cleanly via an isolated hidden iframe (no popup blockers, safe title escaping). */
export function printHtml(title: string, bodyHtml: string): void {
  if (typeof document === "undefined") return;
  const docHtml = `<!DOCTYPE html><html><head><title>${escapeHtml(title)}</title>
  <style>
    *{box-sizing:border-box;font-family:'Public Sans','Segoe UI',Arial,sans-serif;}
    body{margin:0;padding:40px;color:#0b2545;background:#fff;}
    h1{color:#0b3d91;margin:0 0 4px;}
    .muted{color:#64748b;font-size:13px;}
    table{width:100%;border-collapse:collapse;margin-top:24px;}
    th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;}
    th{background:#f1f5f9;text-transform:uppercase;font-size:11px;letter-spacing:.5px;}
    .brandbar{border-top:4px solid #0b3d91;padding-top:20px;}
    .row{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;}
    .badge{display:inline-block;padding:3px 10px;border-radius:4px;background:#e0edff;color:#0b3d91;font-size:12px;font-weight:600;}
    @media print{body{padding:0;}}
  </style></head><body class="brandbar">${bodyHtml}</body></html>`;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.srcdoc = docHtml;

  const cleanup = () => {
    window.setTimeout(() => iframe.remove(), 1500);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  document.body.appendChild(iframe);
}

/** Record an admin action to the activity log (best-effort, non-blocking). */
export async function logActivity(params: {
  action: string;
  entityType?: string;
  entityId?: string;
  description?: string;
}): Promise<void> {
  try {
    const { data } = await supabase.auth.getUser();
    const name =
      (data.user?.user_metadata?.full_name as string | undefined) ||
      data.user?.email ||
      "Admin";
    await supabase.from("activity_log").insert({
      actor_id: data.user?.id ?? null,
      actor_name: name,
      action: params.action,
      entity_type: params.entityType ?? null,
      entity_id: params.entityId ?? null,
      description: params.description ?? null,
    });
  } catch {
    /* logging is best-effort */
  }
}

/** Create an admin notification (best-effort). */
export async function notify(params: {
  title: string;
  body?: string;
  type?: string;
  link?: string;
}): Promise<void> {
  try {
    await supabase.from("notifications").insert({
      title: params.title,
      body: params.body ?? null,
      type: params.type ?? "info",
      link: params.link ?? null,
    });
  } catch {
    /* best-effort */
  }
}
