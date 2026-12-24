import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Phone, Send, Clock, MessageCircle } from "lucide-react";
import { siteConfig, whatsappLink } from "@/lib/site-config";
import { submitContact } from "@/lib/contact.functions";
import { claims, resolveClaim } from "@/lib/company-claims";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const initial = { name: "", email: "", phone: "", message: "" };

export function ContactSection() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function onInquiry(e: Event) {
      const detail = (e as CustomEvent<string>).detail;
      setForm((f) => ({
        ...f,
        message: `Hello, I'd like to request a quote for: ${detail}.`,
      }));
    }
    window.addEventListener("izems:inquiry", onInquiry);
    return () => window.removeEventListener("izems:inquiry", onInquiry);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await submitContact({ data: form });
      toast.success("Thank you! Your message has been sent. We'll be in touch soon.");
      setForm(initial);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const hours = resolveClaim(claims.workingHours);
  return (
    <section id="contact" className="izems-public bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-5xl">
            Request a quote or send us a message.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink/75 sm:text-lg">
            Tell us what you need and our team will get back to you with pricing and availability.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Contact details */}
          <Reveal className="lg:col-span-5">
            <ul className="border-t border-alloy/50">
              <InfoRow icon={MapPin} title="Visit us" lines={[siteConfig.address]} />
              <InfoRow
                icon={Phone}
                title="Call us"
                lines={[siteConfig.phone]}
                href={siteConfig.phoneHref}
              />
              <InfoRow
                icon={Mail}
                title="Email us"
                lines={[siteConfig.email]}
                href={`mailto:${siteConfig.email}`}
              />
              <InfoRow
                icon={MessageCircle}
                title="WhatsApp"
                lines={[siteConfig.phone]}
                href={whatsappLink()}
                external
              />
              {hours && <InfoRow icon={Clock} title={hours.title} lines={[hours.text]} />}
            </ul>
          </Reveal>

          {/* Form */}
          <Reveal delay={80} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              aria-busy={loading}
              className="rounded-sm border border-alloy/60 bg-mist p-6 sm:p-9"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-ink">
                    Full name
                  </Label>
                  <Input
                    id="name"
                    required
                    autoComplete="name"
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="John Doe"
                    className="h-12 border-alloy bg-white text-base"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-ink">
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={30}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+234 800 000 0000"
                    className="h-12 border-alloy bg-white text-base"
                  />
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <Label htmlFor="email" className="text-sm font-semibold text-ink">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={255}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="h-12 border-alloy bg-white text-base"
                />
              </div>
              <div className="mt-6 grid gap-2">
                <Label htmlFor="message" className="text-sm font-semibold text-ink">
                  Message
                </Label>
                <Textarea
                  id="message"
                  required
                  maxLength={2000}
                  rows={6}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us which products and quantities you need…"
                  className="border-alloy bg-white text-base"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="mt-7 h-12 w-full bg-brand text-base font-semibold hover:bg-ink"
              >
                {loading ? "Sending…" : "Send Message"}
                {!loading && <Send className="size-4" />}
              </Button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function InfoRow({
  icon: Icon,
  title,
  lines,
  href,
  external,
}: {
  icon: typeof MapPin;
  title: string;
  lines: string[];
  href?: string;
  external?: boolean;
}) {
  const content = (
    <div className="flex items-start gap-5 border-b border-alloy/50 py-6">
      <Icon className="mt-0.5 size-6 shrink-0 text-steel" strokeWidth={1.6} aria-hidden />
      <div>
        <p className="font-display text-base font-bold text-ink">{title}</p>
        {lines.map((line) => (
          <p key={line} className="mt-1 break-words text-base text-ink/70">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
  return (
    <li>
      {href ? (
        <a
          href={href}
          className="block transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {content}
        </a>
      ) : (
        content
      )}
    </li>
  );
}
