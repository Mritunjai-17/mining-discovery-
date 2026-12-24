import type { Metadata } from "next";

import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import PageHero from "@/components/ui/PageHero";
import SectionTitle from "@/components/ui/SectionTitle";

import { services } from "@/config/content/services";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find(s => s.id === slug);

  if (!service) {
    return {
      title: "Service Not Found | Mining Discovery",
    };
  }

  return {
    title: `${service.title} | Mining Discovery Services`,
    description: service.description,
  };
}

export function generateStaticParams() {
  return services.map(service => ({
    slug: service.id,
  }));
}

import JsonLd from "@/components/ui/JsonLd";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find(s => s.id === slug);

  if (!service) {
    notFound();
  }

  // Get related services (excluding current one)
  const relatedServices = services
    .filter(s => s.id !== service.id)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.fullDescription || service.description,
    provider: {
      "@type": "Organization",
      name: "Mining Discovery",
      url: "https://miningdiscovery.com",
    },
    url: `https://miningdiscovery.com/services/${service.id}`,
  };

  return (
    <main className="bg-[#fcfaf7] overflow-x-hidden">
      <JsonLd data={jsonLd} />

      {/* ── HERO SECTION ── */}
      <PageHero title={service.title} />

      <section className="bg-white border-b border-gray-200">
        <Container className="py-4">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-navy hover:text-brand-gold transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="text-sm font-bold uppercase tracking-wide">Back to Services</span>
          </Link>
        </Container>
      </section>

      {/* ── FULL DESCRIPTION ── */}
      <section className="py-12 bg-white">
        <Container>
          <div className="max-w-4xl">
            <SectionTitle title="About This Service" />
            <div className="mt-8 space-y-6 text-base leading-relaxed font-medium text-gray-600">
              <p>{service.fullDescription}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── KEY BENEFITS ── */}
      <section className="py-12">
        <Container>
          <SectionTitle title="Key Benefits" />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {service.benefits.map((benefit, idx) => (
              <div
                key={idx}
                className="hover:border-brand-gold rounded-3xl border border-gray-100 bg-gray-50/30 p-8 transition-colors hover:shadow-xl"
              >
                <div className="bg-brand-gold text-navy mb-6 flex size-10 items-center justify-center rounded-full font-black">
                  <CheckCircle2 size={20} />
                </div>
                <p className="text-base leading-relaxed font-bold text-gray-600">{benefit}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── OUR PROCESS ── */}
      <section className="bg-navy relative overflow-hidden py-24">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 h-full w-full bg-[radial-gradient(circle_at_50%_50%,#b79347_0%,#b7934700_70%)]" />
        </div>
        <Container className="relative z-10">
          <SectionTitle title="Our Process" className="[&_h2]:text-white [&_span]:text-white" />
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Discovery", desc: "We understand your goals and challenges." },
              { step: "02", title: "Strategy", desc: "We develop a tailored approach for you." },
              { step: "03", title: "Execution", desc: "We implement with precision and care." },
              { step: "04", title: "Results", desc: "We deliver measurable, sustainable outcomes." },
            ].map((item, idx) => (
              <div
                key={idx}
                className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:bg-white/10"
              >
                <div className="bg-brand-gold text-navy mb-6 flex size-10 items-center justify-center rounded-full font-black">
                  {idx + 1}
                </div>
                <h4 className="mb-4 text-xl font-black tracking-tighter text-white uppercase">
                  {item.title}
                </h4>
                <p className="text-sm leading-relaxed font-medium text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── RELATED SERVICES ── */}
      <section className="py-12">
        <Container>
          <SectionTitle title="Other Services" />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedServices.map((relatedService, idx) => (
              <Link key={idx} href={`/services/${relatedService.id}`}>
                <div className="group hover:shadow-brand-gold/10 relative flex w-full flex-col gap-6 overflow-hidden rounded-3xl border border-gray-100 bg-white p-10 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl h-full">
                  <div className="bg-brand-gold/5 group-hover:bg-brand-gold/10 absolute top-0 right-0 -mt-12 -mr-12 h-24 w-24 rounded-bl-full transition-colors" />
                  <div className={`size-14 rounded-2xl flex items-center justify-center shadow-lg ${relatedService.color === 'gold' ? 'bg-brand-gold text-navy' : 'bg-navy text-white'
                    }`}>
                    {relatedService.icon}
                  </div>
                  <div>
                    <h3 className="text-navy mb-3 text-2xl font-black tracking-tighter uppercase">
                      {relatedService.title}
                    </h3>
                    <p className="text-sm leading-relaxed font-medium text-gray-600 line-clamp-3">
                      {relatedService.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── CTA SECTION ── */}
      <section className="py-12">
        <Container>
          <div className="bg-brand-gold relative overflow-hidden rounded-3xl p-16 shadow-2xl lg:p-24 text-left">
            <SectionTitle title="Ready to Get Started?" className="[&_h2]:text-navy [&_span]:text-navy" />
            <div className="relative z-10 max-w-4xl">
              <p className="mb-12 text-base leading-relaxed font-medium text-navy/80">
                Let us help you implement this service and transform your business with Mining Discovery.
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <Button asChild className="bg-navy shadow-navy/20 px-12 py-8 text-sm font-black tracking-widest text-white uppercase shadow-xl transition-all hover:scale-105">
                  <Link href="/contact">Schedule a Consultation</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
