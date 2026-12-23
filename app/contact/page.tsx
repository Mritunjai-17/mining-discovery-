import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import ContactForm from "@/components/features/ContactForm";
import { SOCIAL_LINKS } from "@/config/constants";
import { getSocialIcon } from "@/config/content/social-icons";
import JsonLd from "@/components/ui/JsonLd";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Mining Discovery. We'd love to hear from you.",
};

const CONTACT_INFO = {
  email: "info@miningdiscovery.com",
  locations: ["180 Layfatte street Passaic New Jersey 07055"],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Us | Mining Discovery",
  description: "Get in touch with Mining Discovery.",
  url: "https://miningdiscovery.com/contact",
  mainEntity: {
    "@type": "Organization",
    name: "Mining Discovery",
    email: CONTACT_INFO.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "180 Layfatte street",
      addressLocality: "Passaic",
      addressRegion: "New Jersey",
      postalCode: "07055",
      addressCountry: "US"
    }
  }
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <JsonLd data={jsonLd} />

      <PageHero        title="Contact Us"      />

      {/* ── Main card ── */}
      <section className="py-14 pb-20">
        <Container>
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_0_60px_30px_rgba(0,0,0,0.04)] lg:grid lg:grid-cols-[360px_1fr]">

            {/* LEFT — dark info panel */}
            <div className="relative overflow-hidden bg-navy px-10 py-12">

              {/* Decorative circles (Figma bottom-right accent) */}
              <div className="pointer-events-none absolute -bottom-16 -right-16 size-64 rounded-full bg-white/5" />
              <div className="pointer-events-none absolute -bottom-8 -right-8 size-44 rounded-full bg-white/5" />

              <div className="relative z-10 flex h-full flex-col">
                {/* Heading */}
                <div className="mb-10">
                  <h2 className="text-xl font-semibold text-white">Contact Information</h2>
                  <p className="mt-2 text-sm text-white/50">Say something to start a live chat!</p>
                </div>

                {/* Contact rows */}
                <div className="flex flex-col gap-7">
                  <div className="flex items-start gap-5">
                    <Mail className="mt-0.5 size-5 shrink-0 text-coral" />
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="text-sm text-white transition-colors hover:text-coral"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>

                  <div className="flex items-start gap-5">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-coral" />
                    <p className="text-sm text-white">{CONTACT_INFO.locations.join(", ")}</p>
                  </div>
                </div>

                {/* Social icons — pushed to bottom */}
                <div className="mt-auto pt-16">
                  <div className="flex items-center gap-3">
                    {SOCIAL_LINKS.map((social) => (
                      <a
                        key={social.key}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-coral hover:text-white"
                      >
                        {getSocialIcon(social.key, 16)}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT — form */}
            <div className="flex items-center px-10 py-12 lg:px-14">
              <div className="w-full">
                <ContactForm />
              </div>
            </div>

          </div>
        </Container>
      </section>

    </main>
  );
}
