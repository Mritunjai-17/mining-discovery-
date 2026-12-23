"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import Button from "./ui/Button";
import Container from "./ui/Container";
import Input from "./ui/Input";
import { submitNewsletter } from "@/app/actions/forms";
import { toast } from "sonner";

export default function NewsletterSubscribe() {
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
      setName("");
      setEmail("");
    } else {
      toast.error(result.message);
    }

    setIsSubmitting(false);
  };

  const toggleSelection = (key: keyof typeof selections) => {
    setSelections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="newsletter" className="bg-brand-navy relative w-full overflow-hidden py-20">
      {/* Subtle radial gold glow from top-centre */}
      <div className="pointer-events-none absolute inset-0">
        {/* Radial gradient, not filter:blur(100px) — a 100px blur made WebKit
            allocate a ~1300px offscreen surface on every page (root layout).
            Alpha hex stops, not `transparent`, to avoid Safari's grey fade. */}
        <div className="absolute top-0 left-1/2 aspect-square w-[200%] max-w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#a888481f_0%,#a8884800_70%)]" />
      </div>

      <Container className="relative z-10">
        {/* Icon + gold divider */}
        <div className="mb-6 flex flex-col items-center gap-3">
          <div className="border-brand-gold/30 bg-brand-gold/10 flex size-12 items-center justify-center rounded-full border">
            <Mail className="text-brand-gold size-5" />
          </div>
          <div className="bg-brand-gold h-px w-16" />
        </div>

        <p className="text-brand-gold mb-2 text-center text-xs font-bold tracking-[0.3em] uppercase">
          News &amp; Updates
        </p>
        <h2 className="mb-10 text-center text-3xl font-extrabold tracking-tight text-white uppercase md:text-4xl">
          Subscribe to Our Latest  <span className="text-brand-gold">News &amp; Updates</span>
        </h2>

        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <Input
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              variant="underline"
              inputSize="lg"
              className="border-white/20 text-white placeholder:text-white/40 sm:flex-1"
            />

            <Input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Your E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              variant="underline"
              inputSize="lg"
              className="border-white/20 text-white placeholder:text-white/40 sm:flex-1"
            />

            <Button type="submit" variant="primary" size="lg" disabled={!canSubmit} className="w-full shrink-0 sm:w-auto">
              {isSubmitting ? "Subscribing..." : "Subscribe Now"}
            </Button>
          </form>

          {/* Subscription Options — 2×2 checkbox grid */}
          <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            {[
              { id: "corporateNews", label: "Corporate News" },
              { id: "magazine", label: "Magazine" },
              { id: "dailyNews", label: "Daily Newsletter" },
              { id: "weeklyNews", label: "Weekly Newsletter" },
            ].map((option) => (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center gap-3 text-xs font-medium transition-colors ${selections[option.id as keyof typeof selections]
                  ? "text-brand-gold"
                  : "text-white hover:text-brand-gold"
                  }`}
              >
                <input
                  type="checkbox"
                  checked={selections[option.id as keyof typeof selections]}
                  onChange={() => toggleSelection(option.id as keyof typeof selections)}
                  className="accent-brand-gold size-4 shrink-0 rounded-sm border-white/20 bg-white/5"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-12 flex justify-center border-t border-white/5 pt-8">
          <Link
            href="/newsletter"
            className="hover:text-brand-gold inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-white/50 uppercase transition-colors"
          >
            Browse all newsletters <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
