import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import Button from "@/components/ui/Button";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "About Us | Mining Discovery",
  description:
    "Learn about Mining Discovery — the trusted global voice in mining, founded to bring clarity, depth, and transparency to the mining industry.",
};

import { team, advisors } from "@/config/content/about";
import JsonLd from "@/components/ui/JsonLd";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Us | Mining Discovery",
  description: "Learn about Mining Discovery — the trusted global voice in mining, founded to bring clarity, depth, and transparency to the mining industry.",
  url: "https://miningdiscovery.com/about-us",
  publisher: {
    "@type": "Organization",
    name: "Mining Discovery",
    url: "https://miningdiscovery.com"
  }
};

export default function AboutUs() {
  return (
    <main className="bg-background min-h-screen">
      <JsonLd data={jsonLd} />
      {/* ── HERO ── */}
      <PageHero        title="About Us"      />

      {/* ── ORIGIN ── */}
      <section className="py-12">
        <Container>
          <div className=" max-w-4xl">
            <SectionTitle title="Origin of Mining Discovery" />
            <div className="mt-8 space-y-6 text-base leading-relaxed font-medium text-gray-600">
              <p>
                Mining Discovery began in 2022, founded by{" "}
                <strong className="text-navy">Gaurav Sharma</strong> and{" "}
                <strong className="text-navy">Sagar Bakshi</strong> with a shared vision: to bring
                clarity and depth to a field often clouded by noise and half-truths. Both coming
                from different backgrounds — mining markets and strategic communication — they
                realised the mining sector lacked a strong, trustworthy voice dedicated to the
                stories that matter: corporate actions, sustainability, exploration, regulation,
                investor relations, and innovation.
              </p>
              <p>
                They believed that mining isn&apos;t just about rocks and machines; it&apos;s about
                people, communities, economies, and the future of our planet. And they set out to
                build a platform that honors all of that.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── MANAGEMENT TEAM ── */}
      <section className="py-12">
        <Container>
          <SectionTitle title="Management Team" />
          <div className="mt-8 flex flex-col gap-10">
            {team.map((person) => (
              <div
                key={person.name}
                className={`group hover:shadow-brand-gold/10 relative flex w-full flex-col items-start gap-8 overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl sm:flex-row sm:items-center sm:p-10 ${person.reverse ? "sm:flex-row-reverse" : ""
                }`}
              >
                <div className="bg-brand-gold/5 group-hover:bg-brand-gold/10 absolute top-0 right-0 -mt-16 -mr-16 h-32 w-32 rounded-bl-full transition-colors" />
                <div className="relative z-10 flex w-full items-start gap-4 sm:w-auto">
                  <div className="bg-navy flex size-20 shrink-0 items-center justify-center rounded-2xl text-2xl font-black text-white shadow-lg sm:size-32 sm:text-4xl">
                    {person.initials}
                  </div>
                  <div className="min-w-0 flex-1 sm:hidden">
                    <h3 className="text-navy text-2xl font-black tracking-tighter uppercase">
                      {person.name}
                    </h3>
                    <p className="text-brand-bronze mt-2 text-[10px] font-black tracking-[0.3em] uppercase">
                      {person.role}
                    </p>
                  </div>
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-navy mb-2 hidden text-3xl font-black tracking-tighter uppercase sm:block">
                    {person.name}
                  </h3>
                  <p className="text-brand-bronze mb-6 hidden text-micro font-black tracking-[0.4em] uppercase sm:block">
                    {person.role}
                  </p>
                  <p className="text-sm leading-relaxed font-medium text-gray-600">{person.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── ADVISORS ── */}
      <section className="py-12">
        <Container>
          <SectionTitle title="Advisors" />
          <div className="mt-8 flex flex-col gap-10">
            {advisors.map((advisor) => (
              <div
                key={advisor.name}
                className="group hover:shadow-brand-gold/10 relative flex w-full flex-col items-start gap-8 overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl sm:flex-row sm:items-center sm:p-10"
              >
                <div className="bg-brand-gold/5 group-hover:bg-brand-gold/10 absolute top-0 right-0 -mt-16 -mr-16 h-32 w-32 rounded-bl-full transition-colors" />
                <div className="bg-navy flex size-28 shrink-0 self-start items-center justify-center rounded-2xl text-4xl font-black text-white shadow-lg">
                  {advisor.initials}
                </div>
                <div className="flex-1 ">
                  <h3 className="text-navy mb-2 text-3xl font-black tracking-tighter uppercase">
                    {advisor.name}
                  </h3>
                  <p className="text-brand-bronze mb-6 text-micro font-black tracking-[0.4em] uppercase">
                    Advisor, Mining Discovery
                  </p>
                  <p className="text-sm leading-relaxed font-medium text-left text-gray-600">
                    {advisor.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── OUR PURPOSE ── */}
      <section className="bg-navy relative overflow-hidden py-24">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 h-full w-full bg-[radial-gradient(circle_at_50%_50%,#b79347_0%,#b7934700_70%)]" />
        </div>
        <Container className="relative z-10">
          <div className="mb-20">
            <h2 className="text-5xl font-black tracking-tighter text-white uppercase">
              Our <span className="text-brand-gold">Purpose</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Illuminate the Industry",
                desc: "Report clearly on exploration, production, regulation, investment, and ESG.",
              },
              {
                title: "Insight into Action",
                desc: "Interpret the news so that leaders and investors can make informed decisions.",
              },
              {
                title: "Foster Transparency",
                desc: "Provide a clear view of company operations, risks, and community impact.",
              },
              {
                title: "Build Bridges",
                desc: "Connecting firms, investors, regulators, and communities through journalism and data.",
              },
            ].map((p, i) => (
              <div
                key={i}
                className="group rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all hover:bg-white/10"
              >
                <div className="bg-brand-gold text-navy mb-6 flex size-10 items-center justify-center rounded-full font-black">
                  {i + 1}
                </div>
                <h4 className="mb-4 text-xl font-black tracking-tighter text-white uppercase">
                  {p.title}
                </h4>
                <p className="text-sm leading-relaxed font-medium text-gray-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── OUR PRINCIPLES ── */}
      <section className="py-12">
        <Container>
          <SectionTitle title="Our Principles" />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-5">
            {[
              { title: "Integrity", desc: "Truthful, verified reporting above all else." },
              { title: "Clarity", desc: "Explain complex issues in plain, impactful language." },
              {
                title: "Innovation",
                desc: "Adopting new tools and formats to keep coverage relevant.",
              },
              {
                title: "Respect",
                desc: "Consideration for communities, environment, investors, and workers.",
              },
              {
                title: "Partnership",
                desc: "Collaborating with companies, experts, and institutions as allies.",
              },
            ].map((p, i) => (
              <div
                key={i}
                className="hover:border-brand-gold rounded-2xl border border-gray-100 bg-gray-50/30 p-8 transition-colors"
              >
                <h4 className="text-navy mb-3 text-lg font-black tracking-tighter uppercase">
                  {p.title}
                </h4>
                <p className="text-xs leading-relaxed font-bold text-gray-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── WHAT MAKES US UNIQUE ── */}
      <section className="py-12">
        <Container>
          <SectionTitle title="What Makes Us Unique" />
          <div className="mt-8 mx-auto max-w-5xl overflow-x-auto rounded-3xl border border-gray-100 bg-white shadow-2xl">
            <table className="min-w-[600px] w-full border-collapse text-left">
              <thead>
                <tr className="bg-navy text-white">
                  <th className="p-8 text-sm font-black tracking-widest uppercase">Feature</th>
                  <th className="border-l border-white/10 p-8 text-sm font-black tracking-widest uppercase">
                    Why It Matters
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  {
                    f: "Industry-Focused Journalism",
                    m: "We specialize in mining for depth, context, and consistency.",
                  },
                  {
                    f: "Integrated Approach",
                    m: "We connect reporting, data, and branding — treating them as a single story.",
                  },
                  {
                    f: "Dual Perspective",
                    m: "We address both industry professionals and community stakeholders.",
                  },
                  {
                    f: "Media & Digital Strength",
                    m: "Editorial excellence meets SEO, visual storytelling, and syndication.",
                  },
                  {
                    f: "Founder-Driven Vision",
                    m: "Guided by the personal commitment of our founders for purpose-driven growth.",
                  },
                ].map((row, i) => (
                  <tr key={i} className="transition-colors hover:bg-gray-50">
                    <td className="text-navy border-r border-gray-100 p-8 font-black tracking-tighter uppercase">
                      {row.f}
                    </td>
                    <td className="p-8 font-medium text-gray-600">{row.m}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      {/* ── LOOKING AHEAD ── */}
      <section className="py-12">
        <Container>
          <div className="bg-navy relative overflow-hidden rounded-3xl p-16 shadow-2xl lg:p-24 text-left">
            <SectionTitle title="Looking Ahead" className="[&_h2]:text-white [&_span]:text-white" />
            <div className="relative z-10 max-w-4xl">
              <p className="mb-12 text-base leading-relaxed font-medium text-gray-300">
                Mining Discovery aims to be the trusted global voice in mining — expanding coverage
                in Africa, Latin America, and Asia, developing advanced data tools, enriching video
                storytelling, and nurturing an engaged community that values truth over noise.
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <Button asChild className="bg-brand-gold shadow-brand-gold/20 px-12 py-8 text-sm font-black tracking-widest text-brand-navy uppercase shadow-xl transition-all hover:scale-105">
                  <Link href="/services">Explore Services</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 px-12 py-8 text-sm font-black tracking-widest text-white uppercase transition-all hover:bg-white/5"
                >
                  <Link href="/contact">Get in Touch</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
