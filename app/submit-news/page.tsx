"use client";

import { useEffect, Suspense, useState, type ReactNode } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  TrendingUp,
  Globe,
  Sparkles,
  Map,
  Globe2,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Accordion from "@/components/ui/Accordion";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import PageHero from "@/components/ui/PageHero";
import Button from "@/components/ui/Button";
import { PricingCard } from "@/components/ui/price";

import { pricingPlans, faqs } from "@/config/content/submit-news";

function parsePriceInCents(priceStr: string | number): number {
  const numeric = String(priceStr).replace(/,/g, "");
  return Math.round(parseFloat(numeric) * 100);
}

interface PricingMobileCarouselProps {
  planIcons: ReactNode[];
  onSelectPlan: (planName: string, priceStr: string | number) => () => void;
}

function PricingMobileCarousel({ planIcons, onSelectPlan }: PricingMobileCarouselProps) {
  const popularIndex = pricingPlans.findIndex((plan) => plan.highlight);
  const [activeIndex, setActiveIndex] = useState(popularIndex >= 0 ? popularIndex : 0);
  const activePlan = pricingPlans[activeIndex];

  const move = (direction: -1 | 1) => {
    setActiveIndex((current) => (current + direction + pricingPlans.length) % pricingPlans.length);
  };

  const backPlans = pricingPlans.flatMap((plan, index) =>
    index !== activeIndex ? [{ plan, index }] : []
  );

  return (
    <div className="md:hidden">
      <div
        className="relative mx-auto max-w-sm px-2 pt-7"
        style={{ perspective: "1200px" }}
      >
        {backPlans.map(({ plan, index }, backIndex) => (
          <button
            key={plan.name}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="absolute top-16 z-0 h-[440px] w-[76%] rounded-2xl border border-gray-100 bg-white p-5 text-left opacity-80 shadow-xl shadow-navy/10 transition-all"
            style={{
              left: backIndex === 0 ? "0.25rem" : "auto",
              right: backIndex === 0 ? "auto" : "0.25rem",
              transform:
                backIndex === 0
                  ? "translateX(-34%) rotateY(24deg) rotateZ(-3deg) scale(0.86)"
                  : "translateX(34%) rotateY(-24deg) rotateZ(3deg) scale(0.86)",
              transformStyle: "preserve-3d",
            }}
            aria-label={`Show ${plan.name} package`}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-brand-gold/10 text-brand-gold">
                {planIcons[index] || <TrendingUp size={18} />}
              </div>
              <div>
                <p className="line-clamp-1 text-sm font-black uppercase tracking-tight text-navy">
                  {plan.name}
                </p>
                <p className="text-xs font-bold text-gray-400">Preview package</p>
              </div>
            </div>
            <div className="mb-5">
              <span className="text-3xl font-black tracking-tighter text-navy">${plan.price}</span>
              <span className="ml-1 text-xs font-bold text-gray-400">/ Month</span>
            </div>
            <div className="space-y-3">
              {plan.features.slice(0, 4).map((feature) => (
                <div key={feature} className="flex items-start gap-2">
                  <div className="mt-0.5 size-4 shrink-0 rounded-full border border-brand-gold/20" />
                  <span className="line-clamp-2 text-xs font-bold leading-tight text-gray-400">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </button>
        ))}

        <PricingCard
          className="relative z-10 mx-auto w-[88%] shadow-2xl shadow-navy/10"
          variant={activePlan.highlight ? "popular" : "default"}
          planName={activePlan.name}
          description={activePlan.description}
          price={activePlan.price}
          billingCycle="/ Month"
          features={activePlan.features}
          buttonText="Select Package"
          icon={planIcons[activeIndex] || <TrendingUp size={20} />}
          onSelect={onSelectPlan(activePlan.name, activePlan.price)}
        />
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => move(-1)}
          className="flex size-11 items-center justify-center rounded-full border border-gray-200 bg-white text-navy shadow-sm transition-colors hover:border-brand-gold hover:text-brand-gold"
          aria-label="Previous package"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="flex items-center gap-2">
          {pricingPlans.map((plan, index) => (
            <button
              key={plan.name}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={[
                "h-2.5 rounded-full transition-all",
                index === activeIndex ? "w-8 bg-brand-gold" : "w-2.5 bg-gray-200",
              ].join(" ")}
              aria-label={`Show ${plan.name} package`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => move(1)}
          className="flex size-11 items-center justify-center rounded-full border border-gray-200 bg-white text-navy shadow-sm transition-colors hover:border-brand-gold hover:text-brand-gold"
          aria-label="Next package"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}

function SubmitNewsContent() {
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("success") === "true") {
      const plan = searchParams.get("plan") ?? "your plan";
      toast.success(`Payment successful! ${plan} package is now active.`);
    } else if (searchParams.get("canceled") === "true") {
      toast.error("Checkout was canceled. Your package has not been activated.");
    }
  }, [searchParams]);

  const router = useRouter();

  const handleSelectPlan = (planName: string, priceStr: string | number) => () => {
    const amount = parsePriceInCents(priceStr);
    router.push(
      `/checkout?plan=${encodeURIComponent(planName)}&amount=${amount}&cycle=monthly`
    );
  };

  return (
    <main className="overflow-x-hidden bg-white">
      {/* ── Hero ── */}
      <PageHero        title="Submit Your News"      />



      {/* ── PRICING SECTION ── */}
      <section className="py-12 bg-white">
        <Container>
          <SectionTitle title="Distribution Packages" className="mb-12" />
          {(() => {
            const planIcons = [
              <TrendingUp key="budget" size={20} />,
              <Globe key="national" size={20} />,
              <Sparkles key="ai" size={20} />,
              <Map key="multi" size={20} />,
              <Globe2 key="intl" size={20} />,
              <Building2 key="custom" size={20} />,
            ];
            return (
              <>
                <PricingMobileCarousel planIcons={planIcons} onSelectPlan={handleSelectPlan} />
                <div className="mb-8 hidden items-start gap-8 md:grid md:grid-cols-2 lg:grid-cols-3">
                  {pricingPlans.map((plan, idx) => (
                    <PricingCard
                      key={idx}
                      variant={plan.highlight ? "popular" : "default"}
                      planName={plan.name}
                      description={plan.description}
                      price={plan.price}
                      billingCycle="/ Month"
                      features={plan.features}
                      buttonText="Select Package"
                      icon={planIcons[idx] || <TrendingUp size={20} />}
                      onSelect={handleSelectPlan(plan.name, plan.price)}
                    />
                  ))}
                </div>
              </>
            );
          })()}
        </Container>
      </section>

      {/* ── WEB DEVELOPMENT SERVICES ── */}
      <section className="py-16 bg-gray-50/50">
        <Container>
          <div className="flex flex-col lg:flex-row gap-12 items-center">
            <div className="flex-1 space-y-6">
              <SectionTitle title="Premium Web Development" className="text-left mb-0" />
              <p className="text-gray-600 font-medium leading-relaxed">
                Establish a commanding digital presence with our specialized web development services. We build high-performance, visually stunning websites tailored specifically for the mining sector, designed to attract investors and showcase your projects with clarity.
              </p>
              <ul className="space-y-4">
                {[
                  "Custom Corporate Website Design",
                  "High-Converting Landing Pages",
                  "A/B Testing & Conversion Optimization",
                  "Advanced Technical & On-Page SEO",
                  "Investor Relations (IR) Integration",
                  "Interactive Project Maps & Dashboards",
                  "Mobile-Responsive Architecture",
                  "Custom Analytics & Performance Tracking",
                  "Secure Hosting & Maintenance",
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-bold text-gray-700">
                    <div className="flex items-center justify-center size-6 rounded-full bg-brand-gold/10 text-brand-gold shrink-0">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                 <Button asChild className="bg-navy  hover:bg-navy/90 rounded-xl px-8 py-4 font-black tracking-widest uppercase text-micro shadow-xl transition-all">
                   <Link href="/contact" className=" text-white">Get a Quote</Link>
                 </Button>
              </div>
            </div>
            <div className="flex-1 w-full">
              <div className="relative w-full rounded-3xl overflow-hidden border-8 border-white shadow-2xl bg-gray-100 aspect-[4/3] flex flex-col items-center justify-center">
                 <div className="absolute inset-0 bg-linear-to-br from-navy to-navy/80 flex flex-col items-center justify-center text-white p-8 text-center">
                   <Globe2 size={80} className="text-brand-gold mb-6 opacity-80" strokeWidth={1} />
                   <h3 className="text-3xl font-black uppercase tracking-tighter mb-4">Digital Excellence</h3>
                   <p className="text-sm font-medium text-white/80 max-w-sm mx-auto">
                     Transforming your corporate identity into a powerful investor attraction tool.
                   </p>
                 </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-12 bg-gray-50/50">
        <Container>
          <SectionTitle title="How It Works" className="mb-12" />

          <div className="relative">
            <div className="bg-brand-gold/30 absolute top-10 left-1/2 hidden h-px w-[70%] -translate-x-1/2 lg:block" />
            <div className="relative z-10 grid grid-cols-1 gap-16 lg:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Prepare your story",
                  desc: "Craft your message with precision using our tools or AI assistant.",
                },
                {
                  step: "02",
                  title: "Select distribution",
                  desc: "Choose the package that aligns with your regional or global goals.",
                },
                {
                  step: "03",
                  title: "Get published",
                  desc: "Watch your story reach major news networks and millions of readers.",
                },
              ].map((item, i) => (
                <div key={i} className="group text-center">
                  <div className="bg-navy ring-brand-gold/10 mx-auto mb-8 flex size-20 items-center justify-center rounded-full border-4 border-white text-2xl font-black text-white shadow-2xl ring-4 transition-transform group-hover:scale-110">
                    {item.step}
                  </div>
                  <h4 className="text-navy group-hover:text-brand-gold mb-4 text-xl font-black tracking-tighter uppercase transition-colors">
                    {item.title}
                  </h4>
                  <p className="mx-auto max-w-[250px] text-sm leading-relaxed font-medium text-gray-600">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ── FAQ SECTION ── */}
      <section className="py-12 bg-white border-t border-gray-100">
        <Container >
          <SectionTitle title="Common Questions" className="mb-12" />
          <Accordion items={faqs} numbered defaultOpen={0} />
        </Container>
      </section>

      {/* ── READY TO MAKE HEADLINES ── */}
      <section className="py-12">
        <Container>
          <div className="bg-navy relative overflow-hidden rounded-3xl p-16 shadow-2xl lg:p-24 text-left">
            <SectionTitle title="Ready to make headlines?" className="mb-8 [&_h2]:text-white [&_span]:text-white" />
            <div className="relative z-10 max-w-4xl">
              <div className="flex flex-wrap items-center gap-6">
                <Button asChild className="bg-brand-gold shadow-brand-gold/20 px-12 py-8 text-sm font-black tracking-widest text-brand-navy uppercase shadow-xl transition-all hover:scale-105">
                  <Link href="/contact">Submit News Now</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 px-12 py-8 text-sm font-black tracking-widest text-white uppercase transition-all hover:bg-white/5"
                >
                  <Link href="/contact">Talk to an Expert</Link>
                </Button>
              </div>
              <div className="mt-8 text-micro font-black tracking-widest text-white/40 uppercase">
                No credit card required for consultation
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── INTERESTED IN OUR SERVICES ── */}
      <section className="py-12">
        <Container>
          <div className="bg-navy border-brand-gold relative flex flex-col items-center justify-between overflow-hidden rounded-r-3xl border-l-8 p-12 shadow-2xl lg:flex-row lg:p-16">
            <div className="relative z-10 mb-8 max-w-2xl lg:mb-0">
              <h3 className="mb-4 text-3xl font-black tracking-tighter text-white uppercase lg:text-4xl">
                Looking for marketing services?
              </h3>
              <p className="text-sm font-bold text-gray-600">
                Our expert team is standing by to help you craft the perfect distribution strategy.
              </p>
            </div>
            <Button asChild className="text-navy relative z-10 rounded-xl bg-white px-12 py-6 text-micro font-black tracking-widest uppercase shadow-xl transition-all hover:bg-gray-100 active:scale-95">
              <Link href="/contact">Proceed with Custom Plan</Link>
            </Button>
          </div>
        </Container>
      </section>
    </main >
  );
}

export default function SubmitNewsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50/50">
          <div className="size-8 animate-spin rounded-full border-2 border-gray-200 border-t-brand-gold" />
        </div>
      }
    >
      <SubmitNewsContent />
    </Suspense>
  );
}



