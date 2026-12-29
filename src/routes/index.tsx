import { createFileRoute } from "@tanstack/react-router";
import { getSiteSettingsFromMatches } from "@/lib/site-config";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { HeroSlider } from "@/components/home/HeroSlider";
import { StatsSection } from "@/components/home/StatsSection";
import { FounderSection } from "@/components/home/FounderSection";
import { AboutSection } from "@/components/home/AboutSection";
import { IndustriesSection } from "@/components/home/IndustriesSection";
import { CatalogPromo } from "@/components/home/CatalogPromo";
import { WhyChoose } from "@/components/home/WhyChoose";
import { Testimonials } from "@/components/home/Testimonials";
import { QuoteCta } from "@/components/home/QuoteCta";
import { ContactSection } from "@/components/home/ContactSection";
import { showTestimonials } from "@/lib/company-claims";

export const Route = createFileRoute("/")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    const title = `${settings.name} | ${settings.tagline}`;
    return {
      meta: [
        { title },
        { name: "description", content: settings.description },
        { property: "og:title", content: title },
        { property: "og:description", content: settings.description },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: Index,
});

function Index() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="overlay" />
      <main id="main" className="flex-1">
        <HeroSlider />
        <StatsSection />
        <FounderSection />
        <AboutSection />
        <CatalogPromo />
        <WhyChoose />
        <IndustriesSection />
        {showTestimonials && <Testimonials />}
        <QuoteCta />
        <ContactSection />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
