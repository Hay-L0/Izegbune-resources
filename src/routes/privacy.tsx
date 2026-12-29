import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalLayout, LegalSection } from "@/components/site/LegalLayout";
import { getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

export const Route = createFileRoute("/privacy")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    return {
      meta: [
        { title: `Privacy Policy | ${settings.name}` },
        {
          name: "description",
          content: `Privacy Policy explaining how ${settings.name} collects, uses, stores, and protects personal information submitted through this website.`,
        },
        { property: "og:title", content: `Privacy Policy | ${settings.name}` },
        {
          property: "og:description",
          content: `How ${settings.name} handles enquiries, quotation requests, and newsletter subscriptions.`,
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const settings = useSiteSettings();

  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 2026"
      description={`How ${settings.name} collects, uses, stores, and protects personal information submitted through our website.`}
    >
      <p className="text-sm leading-relaxed">
        This Privacy Policy explains how {settings.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;,
        &ldquo;our&rdquo;) collects, uses, stores, and safeguards the personal information you
        provide when you browse our website, request a quotation, subscribe to product updates, or
        contact our team.
      </p>

      <LegalSection heading="1. Who We Are">
        <p>
          {settings.name} supplies steel pipes, structural steel sections, sheets, plates, rods,
          and industrial building materials from our commercial office at {settings.address}. For
          all privacy enquiries, you may reach us at{" "}
          <a
            className="font-medium text-brand-steel underline hover:text-brand"
            href={`mailto:${settings.email}`}
          >
            {settings.email}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection heading="2. Information We Collect">
        <p>
          We collect only the information you choose to submit through our website forms and direct
          enquiries, together with minimal technical data required to keep those forms reliable and
          secure:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong className="text-ink">Contact &amp; General Enquiry Forms:</strong> When you
            submit an enquiry on our homepage or{" "}
            <Link to="/contact" className="text-brand-steel underline hover:text-brand">
              Contact page
            </Link>
            , we collect your full name, email address, optional telephone number, and message.
          </li>
          <li>
            <strong className="text-ink">Quotation Request Forms:</strong> When you submit a request
            through our{" "}
            <Link to="/quote" className="text-brand-steel underline hover:text-brand">
              Quotation Desk
            </Link>{" "}
            or a product quick-quote dialog, we collect your full name, optional company or project
            name, email address, optional telephone number, selected or custom product details,
            category, quantity, dimensions or thickness, delivery location, order timeline, and
            project notes.
          </li>
          <li>
            <strong className="text-ink">Newsletter Subscriptions:</strong> When you subscribe to
            stock and product updates in our website footer, we collect your email address and
            record your active subscription status.
          </li>
          <li>
            <strong className="text-ink">Technical &amp; Abuse-Prevention Data:</strong> When a
            form is submitted, our server processes standard HTTP request metadata (such as request
            origin and IP address) solely for temporary rate limiting, spam filtering, and service
            security.
          </li>
          <li>
            <strong className="text-ink">Authorised Staff Accounts:</strong> Authorised{" "}
            {settings.name} personnel who sign in to the protected administration dashboard provide
            account credentials and profile details managed through our authentication system.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Why We Collect & How We Use Your Information">
        <p>We use your personal information strictly for legitimate commercial and operational purposes:</p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>Reviewing and replying to general enquiries submitted via our contact forms;</li>
          <li>
            Checking stock availability, evaluating material specifications and haulage locations,
            and issuing commercial quotations;
          </li>
          <li>
            Coordinating follow-up communications, order confirmation, and dispatch arrangements
            with your project team;
          </li>
          <li>
            Sending catalogue notices or stock announcements where you have opted into our
            newsletter;
          </li>
          <li>
            Protecting our website, enquiry forms, and administration portal from automated spam,
            abuse, or unauthorised access.
          </li>
        </ul>
        <p>
          We do <strong className="text-ink">not</strong> sell, rent, or trade your personal
          information to third parties or marketing brokers.
        </p>
      </LegalSection>

      <LegalSection heading="4. Third-Party Services & Disclosures">
        <p>
          To operate this website and manage customer enquiries reliably, we rely on the following
          service providers and external communication tools:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            <strong className="text-ink">Supabase:</strong> Provides our secure cloud database,
            staff authentication, and product media storage where contact messages, quotation
            requests, and newsletter email addresses are stored.
          </li>
          <li>
            <strong className="text-ink">Hosting Infrastructure &amp; Fonts:</strong> Serves the web
            application and loads site typography via Google Fonts.
          </li>
          <li>
            <strong className="text-ink">WhatsApp (Visitor-Initiated Links):</strong> Selecting a
            WhatsApp contact link opens WhatsApp (<code className="font-mono text-xs">wa.me</code>)
            in a separate tab or app; messages exchanged on WhatsApp are governed by WhatsApp&apos;s
            own privacy policy and terms.
          </li>
        </ul>
        <p>
          We may also disclose information where required to comply with applicable Nigerian law, a
          court order, or a lawful regulatory request.
        </p>
      </LegalSection>

      <LegalSection heading="5. Data Retention & Security">
        <p>
          Enquiry messages, quotation requests, and newsletter records are stored in our database
          with role-restricted administrative access and server-side validation controls.
        </p>
        <p>
          We retain your personal information only for as long as reasonably necessary to respond to
          your enquiry, administer related quotations and supply transactions, maintain active
          newsletter subscriptions, or satisfy legitimate business and legal record-keeping
          requirements.
        </p>
        <p>
          We apply appropriate technical and organisational safeguards to protect your data against
          unauthorised access, loss, or misuse, though no method of internet transmission is
          completely immune from risk.
        </p>
      </LegalSection>

      <LegalSection heading="6. Cookies & Browser Storage">
        <p>
          This website uses only strictly necessary browser storage and functional technical items
          needed for staff authentication, interface state, and form security. We do not deploy
          non-essential advertising or analytics tracking cookies. Full details are set out in our{" "}
          <Link to="/cookies" className="font-medium text-brand-steel underline hover:text-brand">
            Cookie Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection heading="7. Your Privacy Rights">
        <p>
          In accordance with applicable data protection laws, including the Nigeria Data Protection
          Act (NDPA), you have the right to:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>Request confirmation of and access to the personal information we hold about you;</li>
          <li>Request correction or updating of inaccurate or incomplete details;</li>
          <li>
            Request deletion of your enquiry, quotation contact record, or newsletter email address,
            subject to any legal or contractual obligations requiring retention;
          </li>
          <li>
            Withdraw consent and unsubscribe from our newsletter updates at any time by contacting
            us.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="8. Contact Us About Your Information">
        <p>
          To exercise any of your privacy rights or ask questions about this Privacy Policy, please
          contact {settings.name} through any of the channels below:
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