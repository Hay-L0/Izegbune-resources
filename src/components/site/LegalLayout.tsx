import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

interface Props {
  title: string;
  updated: string;
  description?: string;
  children: ReactNode;
}

export function LegalLayout({ title, updated, description, children }: Props) {
  const settings = useSiteSettings();
  return (
    <PublicPageShell>
      <PageHeaderBand
        crumbs={[{ label: "Home", to: "/" }, { label: title }]}
        eyebrow={`Legal & Compliance · Last updated ${updated}`}
        title={title}
        description={
          description ??
          `Policies and terms governing the use of the ${settings.name} website, product catalogue, and supply enquiries.`
        }
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="legal-content space-y-8 text-muted-foreground">{children}</div>
        <nav
          aria-label="Related legal documents"
          className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6 text-xs font-medium text-muted-foreground"
        >
          <span className="font-mono uppercase tracking-[0.06em] text-brand-steel">
            Legal Pages:
          </span>
          <Link to="/privacy" className="text-ink underline-offset-4 hover:text-brand hover:underline">
            Privacy Policy
          </Link>
          <Link to="/terms" className="text-ink underline-offset-4 hover:text-brand hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link to="/cookies" className="text-ink underline-offset-4 hover:text-brand hover:underline">
            Cookie Policy
          </Link>
          <Link to="/contact" className="text-ink underline-offset-4 hover:text-brand hover:underline">
            Contact Us
          </Link>
        </nav>
      </div>
    </PublicPageShell>
  );
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-border/70 pt-6 first:border-t-0 first:pt-0">
      <h2 className="mb-3 font-display text-xl font-bold text-ink">{heading}</h2>
      <div className="space-y-3 text-sm leading-relaxed">{children}</div>
    </section>
  );
}