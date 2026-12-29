import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalLayout, LegalSection } from "@/components/site/LegalLayout";
import { getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

export const Route = createFileRoute("/terms")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    return {
      meta: [
        { title: `Terms & Conditions | ${settings.name}` },
        {
          name: "description",
          content: `Terms & Conditions governing access to the ${settings.name} website, product catalogue listings, and quotation enquiries.`,
        },
        { property: "og:title", content: `Terms & Conditions | ${settings.name}` },
        {
          property: "og:description",
          content: `Terms governing website use, product information, and quotation enquiries for ${settings.name}.`,
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: TermsPage,
});

function TermsPage() {
  const settings = useSiteSettings();

  return (
    <LegalLayout
      title="Terms & Conditions"
      updated="December 2026"
      description={`Terms and conditions governing website use, catalogue information, quotation requests, and external links for ${settings.name}.`}
    >
      <p className="text-sm leading-relaxed">
        These Terms &amp; Conditions govern your access to and use of the {settings.name} website
        and its online product catalogue, enquiry forms, quotation desk, and newsletter tools. By
        browsing this website or submitting an enquiry, you agree to be bound by these terms.
      </p>

      <LegalSection heading="1. Website Usage & Acceptable Conduct">
        <p>
          You may use this website for lawful commercial and procurement purposes, including
          reviewing product ranges, subscribing to product notices, and submitting genuine contact
          or quotation requests.
        </p>
        <p>You agree not to:</p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            Use the website for any unlawful, fraudulent, or misleading purpose, or submit false
            enquiries or impersonate another party;
          </li>
          <li>
            Bypass form security checks, run automated scraping or bulk submission scripts, or
            interfere with the availability, integrity, or security of the website;
          </li>
          <li>
            Attempt unauthorised access to restricted administrative routes, accounts, or backend
            systems.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Accuracy of Product Information & Specifications">
        <p>
          Product names, categories, dimensions, thicknesses, grades, weights, images, and
          descriptions published on this website are provided for general commercial guidance.
        </p>
        <p>
          Because steel and industrial building material stock, mill batches, tolerances, and
          market pricing change regularly, {settings.name} does not guarantee that online catalogue
          information is always complete, error-free, or immediately in stock. Exact technical
          specifications, unit pricing, and stock availability are confirmed in writing at the time
          we issue a formal quotation.
        </p>
      </LegalSection>

      <LegalSection heading="3. Quotations, Enquiries & Commercial Sales">
        <p>
          Listings on this website and enquiries submitted through our{" "}
          <Link to="/contact" className="text-brand-steel underline hover:text-brand">
            Contact page
          </Link>{" "}
          or{" "}
          <Link to="/quote" className="text-brand-steel underline hover:text-brand">
            Quotation Desk
          </Link>{" "}
          are invitations to enquire and do not constitute a binding offer to sell or reserve stock.
        </p>
        <p>
          No contract of sale is formed until {settings.name} issues a written quotation or
          proforma invoice and the commercial terms are confirmed by both parties. Payment terms,
          pricing validity windows, dispatch or haulage arrangements, delivery timelines, site
          inspection procedures, returns, and any applicable material warranties are governed
          exclusively by the written terms stated on your confirmed quotation, invoice, or supply
          agreement.
        </p>
      </LegalSection>

      <LegalSection heading="4. Intellectual Property">
        <p>
          All trademarks, trade names, logos, page designs, text, product photography, graphics, and
          software used on this website belong to {settings.name} or its licensors and are
          protected by applicable intellectual property laws.
        </p>
        <p>
          You may view, download, or print pages strictly for your own internal project evaluation
          and procurement planning. You must not reproduce, republish, distribute, modify, or
          commercially exploit any content from this website without our prior written consent.
        </p>
      </LegalSection>

      <LegalSection heading="5. External Links & Third-Party Platforms">
        <p>
          This website provides direct links to external communication platforms such as WhatsApp (
          <code className="font-mono text-xs">wa.me</code>) and relies on third-party hosting and
          font infrastructure. External websites and messaging applications are operated
          independently of {settings.name}, and we are not responsible for their availability,
          content, security, or privacy practices.
        </p>
      </LegalSection>

      <LegalSection heading="6. Limitation of Liability">
        <p>
          This website and its informational content are provided on an &ldquo;as is&rdquo; and
          &ldquo;as available&rdquo; basis. To the fullest extent permitted by applicable law,{" "}
          {settings.name} disclaims all implied warranties regarding uninterrupted website
          operation or accuracy of online catalogue summaries, and shall not be liable for any
          indirect, incidental, special, or consequential loss arising out of your use of, or
          inability to access, this website.
        </p>
        <p>
          Nothing in these Terms &amp; Conditions excludes or limits any liability that cannot
          lawfully be excluded or limited under the laws of the Federal Republic of Nigeria.
        </p>
      </LegalSection>

      <LegalSection heading="7. Changes to These Terms">
        <p>
          {settings.name} may update these Terms &amp; Conditions from time to time by publishing
          an updated version on this page with a revised update date. Your continued use of the
          website after any update takes effect constitutes acceptance of the revised terms.
        </p>
      </LegalSection>

      <LegalSection heading="8. Applicable Law & Dispute Resolution">
        <p>
          These Terms &amp; Conditions are governed by and construed in accordance with the laws of
          the Federal Republic of Nigeria. Any dispute arising out of or in connection with your use
          of this website shall first be addressed through good-faith commercial discussions before
          recourse to the courts of competent jurisdiction in Nigeria.
        </p>
      </LegalSection>

      <LegalSection heading="9. Contact Information">
        <p>
          If you have questions regarding these Terms &amp; Conditions, please contact{" "}
          {settings.name}:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            <strong className="text-ink">Email:</strong>{" "}
            <a
              className="font-medium text-brand-steel underline hover:text-brand"
              href={`mailto:${settings.email}`}
            >
              {settings.email}
            </a>
          </li>
          {settings.phones.map((p) => (
            <li key={`${p.label}-${p.href}`}>
              <strong className="text-ink">Telephone ({p.label}):</strong>{" "}
              <a
                className="font-medium tabular-nums text-brand-steel underline hover:text-brand"
                href={p.href}
              >
                {p.display}
              </a>
            </li>
          ))}
          {settings.whatsappNumbers.map((w) => (
            <li key={`${w.label}-${w.number}`}>
              <strong className="text-ink">{w.label}:</strong>{" "}
              <a
                href={whatsappLink(undefined, w.number, settings.shortName)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium tabular-nums text-brand-steel underline hover:text-brand"
              >
                {w.display}
              </a>
            </li>
          ))}
          <li>
            <strong className="text-ink">Office Address:</strong> {settings.address}
          </li>
        </ul>
      </LegalSection>
    </LegalLayout>
  );
}