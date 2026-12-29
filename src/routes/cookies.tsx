import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalLayout, LegalSection } from "@/components/site/LegalLayout";
import { getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

export const Route = createFileRoute("/cookies")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    return {
      meta: [
        { title: `Cookie Policy | ${settings.name}` },
        {
          name: "description",
          content: `Cookie Policy explaining the essential browser cookies and local storage technologies used on the ${settings.name} website.`,
        },
        { property: "og:title", content: `Cookie Policy | ${settings.name}` },
        {
          property: "og:description",
          content: `Information about essential browser storage and cookies used on the ${settings.name} website.`,
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: CookiePolicyPage,
});

function CookiePolicyPage() {
  const settings = useSiteSettings();

  return (
    <LegalLayout
      title="Cookie Policy"
      updated="December 2026"
      description={`Clear disclosure of the essential cookies and browser storage used on the ${settings.name} website.`}
    >
      <p className="text-sm leading-relaxed">
        This Cookie Policy explains how {settings.name} uses browser cookies and local browser
        storage when you visit or interact with our website.
      </p>

      <LegalSection heading="1. What Are Cookies & Browser Storage?">
        <p>
          Cookies are small text files stored in your browser when you visit a website, while{" "}
          <code className="font-mono text-xs">localStorage</code> allows an application to save small
          key-value entries locally in your browser so essential features work reliably across page
          visits.
        </p>
      </LegalSection>

      <LegalSection heading="2. Technologies Used on This Website">
        <p>
          We keep browser storage strictly minimal. This website uses only the following essential
          and functional mechanisms:
        </p>

        <div className="mt-3 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-sunken text-ink">
                <th className="px-4 py-3 font-display font-bold">Category &amp; Mechanism</th>
                <th className="px-4 py-3 font-display font-bold">Purpose</th>
                <th className="px-4 py-3 font-display font-bold">Applies To</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface">
              <tr>
                <td className="px-4 py-3 align-top font-medium text-ink">
                  Authentication Session Storage
                  <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
                    localStorage (Supabase Auth keys)
                  </span>
                </td>
                <td className="px-4 py-3 align-top">
                  Maintains secure authentication sessions and token refresh when authorised
                  personnel sign into the administration portal.
                </td>
                <td className="px-4 py-3 align-top">Signed-in staff / administrators only</td>
              </tr>
              <tr>
                <td className="px-4 py-3 align-top font-medium text-ink">
                  Interface Layout State
                  <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
                    localStorage (izems_admin_sidebar_collapsed) &amp; UI cookie (sidebar_state)
                  </span>
                </td>
                <td className="px-4 py-3 align-top">
                  Remembers whether the administration navigation sidebar is expanded or collapsed
                  between sessions.
                </td>
                <td className="px-4 py-3 align-top">Signed-in staff / administrators only</td>
              </tr>
              <tr>
                <td className="px-4 py-3 align-top font-medium text-ink">
                  Form Security Verification
                  <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
                    In-memory signed form token (no tracking cookie)
                  </span>
                </td>
                <td className="px-4 py-3 align-top">
                  Protects the public Quotation Desk form against automated bot and spam submissions
                  during your active page session.
                </td>
                <td className="px-4 py-3 align-top">Visitors opening the Quotation Desk</td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection heading="3. Non-Essential Analytics & Advertising Cookies">
        <p>
          <strong className="text-ink">
            This website does not use non-essential analytics, advertising, or cross-site tracking
            cookies.
          </strong>{" "}
          We do not run third-party advertising networks, marketing pixels, or behavioural tracking
          scripts on our pages.
        </p>
        <p>
          Because only strictly necessary functional mechanisms are used, an intrusive cookie
          consent banner is not required when browsing the site. Should we introduce any optional
          analytics or marketing cookies in the future, we will update this policy and provide clear
          consent controls before any non-essential scripts are enabled.
        </p>
      </LegalSection>

      <LegalSection heading="4. Third-Party Services & Outbound Links">
        <p>
          Certain technical resources and optional outbound links interact with external services:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            <strong className="text-ink">Google Fonts:</strong> Requests to{" "}
            <code className="font-mono text-xs">fonts.googleapis.com</code> and{" "}
            <code className="font-mono text-xs">fonts.gstatic.com</code> deliver the website&apos;s
            typefaces.
          </li>
          <li>
            <strong className="text-ink">WhatsApp Links:</strong> When you click a WhatsApp contact
            link, you leave this website for WhatsApp (<code className="font-mono text-xs">wa.me</code>
            ), which operates under WhatsApp&apos;s own cookie and privacy policies.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Managing Cookies & Storage in Your Browser">
        <p>
          You can inspect, block, or clear cookies and site storage at any time via your browser&apos;s
          privacy or site-data settings. Public visitors can browse the website, product catalogue,
          and enquiry forms normally even with cookies restricted; clearing or blocking site storage
          primarily affects persistent staff login sessions in the administration portal.
        </p>
      </LegalSection>

      <LegalSection heading="6. Relationship to Privacy Policy & Contact">
        <p>
          For further information on how we process contact, quotation, and newsletter details,
          please read our{" "}
          <Link to="/privacy" className="font-medium text-brand-steel underline hover:text-brand">
            Privacy Policy
          </Link>
          . If you have questions about this Cookie Policy, contact {settings.name}:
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
