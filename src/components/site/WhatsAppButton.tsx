import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, X } from "lucide-react";
import { whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

export function WhatsAppButton() {
  const settings = useSiteSettings();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Choose a WhatsApp line"
          className="w-64 rounded-sm border border-border bg-surface-elevated p-2 shadow-xl"
        >
          <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-brand-steel">
            Chat on WhatsApp
          </p>
          <div className="space-y-1">
            {settings.whatsappNumbers.map((w) => (
              <a
                key={`${w.label}-${w.number}`}
                role="menuitem"
                href={whatsappLink(undefined, w.number, settings.shortName)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-sm text-ink transition-colors hover:bg-surface-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="size-4 shrink-0 text-whatsapp" aria-hidden />
                  <span>
                    <span className="block font-semibold tabular-nums leading-tight">
                      {w.display}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">{w.label}</span>
                  </span>
                </span>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        aria-label={open ? "Close WhatsApp options" : "Chat with us on WhatsApp"}
        onClick={() => setOpen((prev) => !prev)}
        className="flex size-14 cursor-pointer items-center justify-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 hover:bg-whatsapp-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp focus-visible:ring-offset-2"
      >
        {open ? <X className="size-6" aria-hidden /> : <MessageCircle className="size-7" aria-hidden />}
      </button>
    </div>
  );
}