import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { HeroSlider } from "@/components/home/HeroSlider";
import { StatsSection } from "@/components/home/StatsSection";
import { AboutSection } from "@/components/home/AboutSection";
import { IndustriesSection } from "@/components/home/IndustriesSection";
import { CatalogPromo } from "@/components/home/CatalogPromo";
import { WhyChoose } from "@/components/home/WhyChoose";
import { DistributionSection } from "@/components/home/DistributionSection";
import { Testimonials } from "@/components/home/Testimonials";
import { QuoteCta } from "@/components/home/QuoteCta";
import { ContactSection } from "@/components/home/ContactSection";
import { showTestimonials } from "@/lib/company-claims";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: `${siteConfig.name} | ${siteConfig.tagline}`,
      },
      { name: "description", content: siteConfig.description },
      { property: "og:title", content: `${siteConfig.name} | ${siteConfig.tagline}` },
      { property: "og:description", content: siteConfig.description },
      { property: "og:type", content: "website" },
    ],
  }),
  // The homepage only needs site settings (owner photo). It never loads the
  // product catalogue; that lives on /products.
  // Server functions are imported inside the loader (not at the top of the file)
  // so the route bundle never evaluates them during module start-up. See
  // HARDENING_REPORT.md ("Build output / chunk cycle").
  loader: async () => {
    const { getSiteSettings } = await import("@/lib/catalog.functions");
    const settings = await getSiteSettings();
    return { settings };
  },
  component: Index,
});

function Index() {
  const { settings } = Route.useLoaderData();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="overlay" />
      <main id="main" className="flex-1">
        <HeroSlider />
        <StatsSection />
        <AboutSection ownerImage={settings.owner_image_url} />
        <IndustriesSection />
        <CatalogPromo />
        <WhyChoose />
        <DistributionSection />
        {showTestimonials && <Testimonials />}
        <QuoteCta />
        <ContactSection />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
