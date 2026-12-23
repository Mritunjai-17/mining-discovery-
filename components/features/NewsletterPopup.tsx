"use client";

import { useState, useEffect, type FormEvent } from "react";
import { X, Check, Bell } from "lucide-react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { submitNewsletter } from "@/app/actions/forms";
import { toast } from "sonner";

export default function NewsletterPopup() {
  const [isMounted, setIsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selections, setSelections] = useState({
    corporateNews: false,
    magazine: false,
    dailyNews: false,
    weeklyNews: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasSelection = Object.values(selections).some(Boolean);
  const canSubmit = email.trim() !== "" && hasSelection && !isSubmitting;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
    const hasSubscribed = document.cookie.includes("newsletter_subscribed=true");
    const hasDismissed = document.cookie.includes("newsletter_dismissed=true");
    
    if (!hasSubscribed && !hasDismissed) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismissPopup = () => {
    setIsOpen(false);
    // 1 day expiration (86400 seconds)
    document.cookie = "newsletter_dismissed=true; max-age=86400; path=/";
  };

  const completeSubscription = () => {
    setIsOpen(false);
    // 10 years expiration (315360000 seconds)
    document.cookie = "newsletter_subscribed=true; max-age=315360000; path=/";
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("name", name);
    formData.append("corporateNews", String(selections.corporateNews));
    formData.append("magazine", String(selections.magazine));
    formData.append("dailyNews", String(selections.dailyNews));
    formData.append("weeklyNews", String(selections.weeklyNews));

    const result = await submitNewsletter(formData);

    if (result.success) {
      toast.success(result.message);
      completeSubscription();
    } else {
      toast.error(result.message);
    }

    setIsSubmitting(false);
  };

  const toggleSelection = (key: keyof typeof selections) => {
    setSelections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!isMounted) return null;

  return (
    <Modal
      open={isOpen}
      onClose={dismissPopup}
      label="Subscribe to the Mining Discovery newsletter"
      backdropClassName="bg-navy/60 backdrop-blur-md animate-in fade-in duration-700"
      panelClassName="flex w-full max-w-[900px] max-h-[90dvh] overflow-hidden rounded-[2.5rem] bg-navy border border-white/5 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.6)] animate-in zoom-in-95 duration-700 lg:h-[600px]"
    >
        {/* Left Side: Cinematic Visual */}
        <div className="relative hidden w-2/5 lg:block bg-navy">
          <Image
            src="/bull.jpeg"
            alt="Mining Newsletter"
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
          {/* Edge Blending - Smoothly merges the center line and bottom into the navy background */}
          <div className="absolute inset-y-0 right-0 w-32 bg-linear-to-r from-[#08112100] to-navy" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-navy/80 via-navy/20 to-[#08112100]" />
          <div className="absolute bottom-12 left-12 right-12">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-gold/20 px-3 py-1 backdrop-blur-md">
              <Bell className="text-brand-gold size-3" />
              <span className="text-brand-gold text-[10px] font-black tracking-widest uppercase">Global Updates</span>
            </div>
            <h3 className="text-2xl font-black leading-tight text-white uppercase">
              Stay ahead <br />
              <span className="text-brand-gold">of the curve.</span>
            </h3>
          </div>
        </div>

        {/* Right Side: Sophisticated Form */}
        <div className="flex flex-1 flex-col justify-center overflow-y-auto p-8 sm:p-12 lg:p-16">
          <button
            type="button"
            onClick={dismissPopup}
            className="absolute top-4 right-4 z-10 p-3 text-white/70 transition-all hover:rotate-90 hover:text-white sm:top-6 sm:right-6"
            aria-label="Close"
          >
            <X size={22} />
          </button>

          <div className="relative">
            <h2 className="text-3xl font-black tracking-tighter text-white uppercase sm:text-4xl">
              The Insight <br />
              <span className="text-brand-gold">Community.</span>
            </h2>
            <p className="mt-4 text-sm font-medium leading-relaxed text-white/70">
              Get premium mining intelligence, digital magazines, and corporate news delivered to you first.
            </p>

            <form onSubmit={handleSubmit} className="mt-10 space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <Input
                  type="text"
                  placeholder="Full Name"
                  aria-label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  variant="underline"
                  className="border-white/10 py-4 text-white placeholder:text-white/50 focus:border-brand-gold"
                />
                <Input
                  type="email"
                  placeholder="Email Address"
                  aria-label="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  variant="underline"
                  className="border-white/10 py-4 text-white placeholder:text-white/50 focus:border-brand-gold"
                />
              </div>

              {/* Pill-style Selections — 2×2 grid */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { id: "corporateNews", label: "Corporate News" },
                  { id: "magazine", label: "Magazine" },
                  { id: "dailyNews", label: "Daily Newsletter" },
                  { id: "weeklyNews", label: "Weekly Newsletter" },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selections[option.id as keyof typeof selections]}
                    onClick={() => toggleSelection(option.id as keyof typeof selections)}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 py-3 text-[10px] font-black tracking-widest uppercase transition-all duration-300 ${selections[option.id as keyof typeof selections]
                        ? "bg-brand-gold border-brand-gold text-navy shadow-lg shadow-brand-gold/20"
                        : "border-white/10 bg-white/5 text-white/70 hover:border-white/30 hover:text-white"
                      }`}
                  >
                    {selections[option.id as keyof typeof selections] && <Check size={10} strokeWidth={4} />}
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!canSubmit}
                  className="w-full rounded-2xl py-8 text-sm font-black tracking-[0.2em] uppercase shadow-2xl transition-transform active:scale-95"
                >
                  {isSubmitting ? "Processing..." : "Subscribe Now"}
                </Button>

                <p className="mt-6 text-center text-[10px] font-medium text-white/70">
                  By subscribing, you agree to our terms and privacy policy.
                  <button
                    type="button"
                    onClick={dismissPopup}
                    className="ml-1 inline-block text-white/80 underline hover:text-white"
                  >
                    Maybe later
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
    </Modal>
  );
}
