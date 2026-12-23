import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Star,
  Globe,
  MousePointer2,
  Shield,
} from "lucide-react";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import PageHero from "@/components/ui/PageHero";
import ServicesFAQ from "./ServicesFAQ";

export const metadata: Metadata = {
  title: "Services | Mining Discovery",
  description: "Bespoke media and marketing solutions for the global mining industry.",
};

import { services, faqs } from "@/config/content/services";

export default function ServicesPage() {
  return (
    <main className="bg-background min-h-screen">
      {/* ── HERO ── */}
      <PageHero        title="Our Services"      />

      {/* ── CORE SOLUTIONS GRID ── */}
      <section id="solutions" className="py-12 bg-white">
        <Container>
          <SectionTitle title="Core Solutions" className="mb-12" />
          <div className="relative z-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, idx) => (
              <Link
                key={idx}
                href={`/services/${service.id}`}
              >
                <div
                  className={`group relative p-10 flex flex-col h-full transition-all duration-500 hover:-translate-y-2 rounded-sm border cursor-pointer ${service.color === 'gold'
                      ? 'bg-brand-gold border-brand-gold/20 shadow-[0_20px_50px_rgba(168,136,72,0.15)]'
                      : 'bg-navy border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.2)]'
                    }`}
                >
                  {/* Decorative Number */}
                  <div className={`absolute top-6 right-8 text-4xl font-black opacity-10 transition-opacity group-hover:opacity-20 ${service.color === 'gold' ? 'text-navy' : 'text-white'
                    }`}>
                    0{idx + 1}
                  </div>

                  {/* Icon Circle */}
                  <div className={`size-12 rounded-full flex items-center justify-center mb-8 transition-transform duration-500 group-hover:scale-110 ${service.color === 'gold'
                      ? 'bg-navy text-brand-gold'
                      : 'bg-brand-gold text-navy'
                    }`}>
                    {service.icon}
                  </div>

                  <div className="flex items-start gap-4 mb-6">
                    {/* Vertical Accent Line (from original design) */}
                    <div className={`w-1 h-8 rounded-full mt-1 ${service.color === 'gold' ? 'bg-navy' : 'bg-brand-gold'
                      }`} />
                    <h3 className={`text-2xl font-black uppercase tracking-tighter leading-tight ${service.color === 'gold' ? 'text-navy' : 'text-white'
                      }`}>
                      {service.title}
                    </h3>
                  </div>

                  <p className={`text-sm leading-relaxed mb-10 flex-grow ${service.color === 'gold' ? 'text-navy/70' : 'text-gray-600'
                    }`}>
                    {service.description}
                  </p>

                  <div className="mt-auto pt-6 border-t border-current/10">
                    <div
                      className={`inline-flex items-center gap-3 font-black uppercase tracking-widest text-[11px] transition-all group-hover:gap-5 ${service.color === 'gold' ? 'text-navy' : 'text-brand-gold'
                        }`}
                    >
                      Learn More <ArrowRight size={16} />
                    </div>
                  </div>

                  {/* Hover Glow Effect */}
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-sm blur-3xl -z-10 ${service.color === 'gold' ? 'bg-brand-gold/30' : 'bg-navy/30'
                    }`} />
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── TRUST & DATA ── */}
      <section className="bg-navy relative overflow-hidden py-12">
        {/* Subtle Texture Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]" />

        <Container className="relative z-10">
          <div className="grid grid-cols-1 items-center gap-24 lg:grid-cols-2">
            <div>
              <h2 className="mb-8 text-5xl leading-tight font-black tracking-tighter text-white uppercase">
                WE OPERATE AT THE <br />
                <span className="text-brand-gold">INTERSECTION</span> OF <br />
                MEDIA & CAPITAL.
              </h2>
              <p className="mb-12 max-w-lg text-lg text-gray-600">
                Our approach is data-driven and results-oriented. We provide the clarity required
                for complex mineral investment decisions.
              </p>
              <div className="grid grid-cols-2 gap-8">
                {[
                  { label: "Global Reach", val: "1.2M+", icon: <Globe size={24} /> },
                  { label: "Integrity", val: "100%", icon: <Shield size={24} /> },
                  { label: "Daily Actions", val: "500k+", icon: <MousePointer2 size={24} /> },
                  { label: "Industry Insights", val: "24/7", icon: <Star size={24} /> },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col gap-3">
                    <div className="text-brand-gold">{item.icon}</div>
                    <div className="text-3xl font-black text-white">{item.val}</div>
                    <div className="text-micro font-black tracking-[0.3em] text-gray-600 uppercase">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-brand-gold/20 absolute -inset-10 rounded-full blur-[80px]" />
              <div className="relative aspect-square overflow-hidden rounded-sm border border-white/10 shadow-2xl">
                <Image
                  src="/services/digital-marketing.png"
                  alt="Analytics"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── FAQ SECTION ── */}
      <section className="py-12 bg-surface-muted">
        <Container>
          <SectionTitle title="Partnership Questions" className="mb-12" />
          <ServicesFAQ items={faqs} />
        </Container>
      </section>

      {/* ── BOLD CTA ── */}
      <section className="py-12">
        <Container>
          <div className="bg-brand-gold text-navy group relative overflow-hidden rounded-sm p-16 shadow-2xl md:p-24 text-left">
            <div className="absolute inset-0 bg-white opacity-0 transition-opacity duration-700 group-hover:opacity-10" />
            <div className="relative z-10">
              <SectionTitle title="Ready to scale your story?" className="mb-10 [&_h2]:text-navy [&_span]:text-navy" />
              <p className="text-navy/70 mb-12 max-w-xl text-lg font-bold">
                Join the global mining firms who trust Mining Discovery for their strategic
                communication and investor relations needs.
              </p>
              <Link
                href="/contact"
                className="bg-navy inline-block rounded-sm px-12 py-6 text-sm font-black tracking-[0.2em] text-white uppercase shadow-2xl transition-all hover:scale-105"
              >
                Secure Your Presence
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
