"use client";

import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import Button from "./Button";
import { submitNewsletter } from "@/app/actions/forms";
import { toast } from "sonner";

export default function NewsletterCard() {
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

  const handleSubscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("corporateNews", String(selections.corporateNews));
    formData.append("magazine", String(selections.magazine));
    formData.append("dailyNews", String(selections.dailyNews));
    formData.append("weeklyNews", String(selections.weeklyNews));

    const result = await submitNewsletter(formData);

    if (result.success) {
      toast.success(result.message);
      setEmail("");
      setSelections({ corporateNews: false, magazine: false, dailyNews: false, weeklyNews: false });
    } else {
      toast.error(result.message);
    }

    setIsSubmitting(false);
  };

  const toggleSelection = (key: keyof typeof selections) => {
    setSelections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-brand-navy border-brand-navy relative mb-8 overflow-hidden rounded-sm border p-6">
      {/* Gold top accent bar */}
      <div className="bg-brand-gold mb-4 h-0.5 w-10" />

      <div className="mb-3 flex items-center gap-3">
        <div className="border-brand-gold/40 bg-brand-gold/10 flex size-9 shrink-0 items-center justify-center rounded-sm border">
          <Mail className="text-brand-gold size-4" />
        </div>
        <div>
          <h3 className="text-base font-bold tracking-tight text-white">
            Daily <span className="text-brand-gold">Newsletter</span>
          </h3>
          <p className="text-xs text-white/70">Top mining stories delivered to your inbox.</p>
        </div>
      </div>

      <form onSubmit={handleSubscribe} className="space-y-4">
        <input
          type="email"
          name="sidebar-email"
          autoComplete="email"
          placeholder="Enter your e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="focus-visible:ring-brand-gold w-full rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 focus-visible:ring-1 focus-visible:outline-none"
        />

        {/* Subscription Options — 2×2 checkbox grid */}
        <div className="space-y-3 pt-2">
          {[
            { id: "corporateNews", label: "Corporate News" },
            { id: "magazine", label: "Magazine" },
            { id: "dailyNews", label: "Daily Newsletter" },
            { id: "weeklyNews", label: "Weekly Newsletter" },
          ].map((option) => (
            <label
              key={option.id}
              className={`flex cursor-pointer items-center gap-2.5 text-xs font-medium transition-colors ${
                selections[option.id as keyof typeof selections]
                  ? "text-brand-gold"
                  : "hover:text-brand-gold text-white"
              }`}
            >
              <input
                type="checkbox"
                checked={selections[option.id as keyof typeof selections]}
                onChange={() => toggleSelection(option.id as keyof typeof selections)}
                className="accent-brand-gold size-4 shrink-0"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>

        <Button type="submit" variant="primary" size="md" className="w-full" disabled={!canSubmit}>
          {isSubmitting ? "Subscribing..." : "Subscribe Now"}
        </Button>
      </form>
    </div>
  );
}
