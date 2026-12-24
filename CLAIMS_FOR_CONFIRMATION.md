# Claims for management confirmation

Nothing below has been verified. These statements came from the original site. Until someone confirms
them, the website shows **neutral wording or hides them**. Edit `src/lib/company-claims.ts`, check the
evidence, set `verified: true`, redeploy.

| Claim (confirmed wording) | Where it appears | Shown now (unverified) | Evidence to check |
| --- | --- | --- | --- |
| 15+ years of experience | Statistics strip | Hidden (strip hidden if none confirmed) | Registration date / records |
| 2,000+ happy customers | Statistics strip | Hidden | Customer or invoice records |
| 50+ product lines | Statistics strip | Hidden | Current product list |
| 36 states delivered to | Statistics strip | Hidden | Delivery records by state |
| "For over a decade we have helped…" | About | "We help contractors, fabricators and developers source steel and building materials for their projects." | Year trading started |
| "Genuine, certified steel… trusted mills… industry-grade standards" | About list, Why IZEMS | "Specification-led supply" | Certificates, mill test reports, standards |
| "Fair wholesale and retail pricing" | About list, Why IZEMS | "Clear quotations" | That both wholesale and retail are offered |
| "Nationwide delivery… across Nigeria" | Hero slide 3, About list, Why IZEMS, supply section, SEO text | "Delivery support" | Areas actually served |
| "Proven Track Record… years of dependable supply" | Why IZEMS | Hidden | Years trading, repeat customers |
| "Sourced from trusted mills" | Supply section | "Tell us the grade and specification you need and we source against it." | Real suppliers/mills |
| Opening hours "Mon – Sat: 8:00am – 6:00pm" | Contact | Hidden | Real hours |
| Search/social description and `areaServed: NG` | Page metadata, structured data | Neutral description, no `areaServed` | Same as delivery and quality |

## Not controlled by the switch, but please review

- **Testimonials** (`src/components/home/Testimonials.tsx`): eight named customers from the original site, including
  statements such as "for three years". Confirm each person agreed to be quoted. To hide the whole section:
  set `showTestimonials = false` in `company-claims.ts`.
- **Industries list** (Construction, Infrastructure, Manufacturing, Fabrication, Engineering, Industrial Development):
  worded as materials that suit each sector, not as a list of customers.
- **Terms & Conditions**, delivery section ("We aim to deliver within agreed timeframes across Nigeria"):
  legal text, not edited. Have it reviewed with the delivery claim.
- **"Premium"** in the tagline and hero ("Premium Steel & Building Materials") is the brand's own positioning from
  the logo and your brief. Confirm you are comfortable with it.
