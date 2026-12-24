"use client";

import { Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { submitNewsletter } from "@/app/actions/forms";
import Button from "@/components/ui/Button";

/**
 * Editorial dark-navy newsletter subscription card dedicated to the /news
 * section. Preserves the exact server action, validation, and checkbox fields
 * of the shared NewsletterCard without modifying homepage components.
 */
export default function NewsNewsletterBox() {
  const [email, setEmail] = useState("");
  const [selections, setSelections] = useState({
    corporateNews: false,
    magazine: false,
    dailyNews: true,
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
      setSelections({
        corporateNews: false,
        magazine: false,
        dailyNews: true,
        weeklyNews: false,
      });
    } else {
      toast.error(result.message);
    }

    setIsSubmitting(false);
  };

  const toggleSelection = (key: keyof typeof selections) => {
    setSelections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      aria-label="Newsletter subscription"
      className="bg-brand-navy relative overflow-hidden rounded-xs p-6"
    >
      <div className="bg-brand-gold absolute inset-x-0 top-0 h-0.5" aria-hidden="true" />

      <div className="flex items-start gap-3">
        <div className="border-brand-gold/40 bg-brand-gold/10 mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xs border">
          <Mail className="text-brand-gold size-4" />
        </div>
        <div>
          <p className="text-brand-gold text-xs font-bold tracking-widest uppercase">Briefings</p>
          <h3 className="font-editorial mt-0.5 text-xl leading-tight font-semibold text-white">
            Daily Newsletter
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-white/75">
            Essential mining, metals, and market intelligence delivered directly to your inbox.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubscribe} className="mt-5 space-y-4">
        <div>
          <label htmlFor="news-sidebar-email" className="sr-only">
            Email address
          </label>
          <input
            id="news-sidebar-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-visible:border-brand-gold w-full rounded-xs border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus-visible:outline-none"
          />
        </div>

        <fieldset className="space-y-2.5">
          <legend className="sr-only">Select newsletters</legend>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
            {[
              { id: "dailyNews", label: "Daily News" },
              { id: "weeklyNews", label: "Weekly Digest" },
              { id: "corporateNews", label: "Corporate News" },
              { id: "magazine", label: "Magazine" },
            ].map((option) => {
              const checked = selections[option.id as keyof typeof selections];
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-center gap-2 text-xs font-medium transition-colors ${
                    checked ? "text-brand-sand" : "text-white/80 hover:text-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSelection(option.id as keyof typeof selections)}
                    className="accent-brand-gold size-3.5 shrink-0"
                  />
                  <span className="leading-tight">{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          rounded="default"
          className="w-full rounded-xs text-xs tracking-widest"
          disabled={!canSubmit}
        >
          {isSubmitting ? "Subscribing..." : "Subscribe"}
        </Button>

        {!hasSelection && (
          <p className="text-center text-xs text-amber-200">
            Select at least one briefing to subscribe.
          </p>
        )}
      </form>
    </section>
  );
}
