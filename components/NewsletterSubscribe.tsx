"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { submitNewsletter } from "@/app/actions/forms";
import Button from "./ui/Button";
import Container from "./ui/Container";

const SUBSCRIPTION_OPTIONS = [
  { id: "corporateNews", label: "Corporate News" },
  { id: "magazine", label: "Magazine" },
  { id: "dailyNews", label: "Daily Newsletter" },
  { id: "weeklyNews", label: "Weekly Newsletter" },
] as const;

type SubscriptionKey = (typeof SUBSCRIPTION_OPTIONS)[number]["id"];

export default function NewsletterSubscribe() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selections, setSelections] = useState<Record<SubscriptionKey, boolean>>({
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

    try {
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
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSelection = (key: SubscriptionKey) => {
    setSelections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="bg-brand-navy w-full py-12 md:py-15"
    >
      <Container>
        <div className="mx-auto grid max-w-250 grid-cols-1 gap-8 md:grid-cols-12 md:items-start md:gap-10 lg:gap-14">
          <div className="md:col-span-5">
            <p className="text-brand-gold text-xs font-semibold tracking-widest uppercase">
              MINING DISCOVERY · NEWSLETTER
            </p>
            <h2
              id="newsletter-heading"
              className="mt-3 text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl"
            >
              The latest from the mining world.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Curated market briefings, corporate news, and digital editions delivered straight to
              your inbox.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 md:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="newsletter-name" className="sr-only">
                  Your Name
                </label>
                <input
                  id="newsletter-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="focus:border-brand-gold focus-visible:outline-brand-gold h-12 w-full rounded-lg border border-white/20 bg-white/5 px-4 text-sm text-white transition-colors placeholder:text-white/50 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
                />
              </div>

              <div>
                <label htmlFor="newsletter-email" className="sr-only">
                  Your E-mail
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Your E-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="focus:border-brand-gold focus-visible:outline-brand-gold h-12 w-full rounded-lg border border-white/20 bg-white/5 px-4 text-sm text-white transition-colors placeholder:text-white/50 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
                />
              </div>
            </div>

            <fieldset>
              <legend className="sr-only">Subscription preferences</legend>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-8">
                {SUBSCRIPTION_OPTIONS.map((option) => {
                  const checked = selections[option.id];
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center gap-2.5 py-0.5 text-sm leading-snug font-medium transition-colors ${
                        checked ? "text-brand-gold" : "text-white/85 hover:text-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelection(option.id)}
                        className="accent-brand-gold size-4 shrink-0 rounded-sm border-white/30 bg-white/5"
                      />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!canSubmit}
                className="w-full shrink-0 tracking-wider sm:w-auto"
              >
                {isSubmitting ? "Subscribing..." : "Subscribe"}
              </Button>
              <p className="text-xs leading-relaxed text-white/60">
                We respect your privacy. Unsubscribe at any time.
              </p>
            </div>
          </form>
        </div>
      </Container>
    </section>
  );
}
