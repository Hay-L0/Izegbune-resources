import type { ReactNode } from "react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";

interface Props {
  title: string;
  updated: string;
  children: ReactNode;
}

export function LegalLayout({ title, updated, children }: Props) {
  return (
    <PublicPageShell>
      <PageHeaderBand
        crumbs={[{ label: "Home", to: "/" }, { label: title }]}
        eyebrow={`Legal & Compliance · Last updated ${updated}`}
        title={title}
        description="Official terms and policies governing the use of the IZEMS Global Resources Ltd website and materials supply enquiries."
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="legal-content space-y-8 text-muted-foreground">{children}</div>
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