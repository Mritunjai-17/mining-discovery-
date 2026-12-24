"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface AccordionItem {
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Show numbered badges beside each question */
  numbered?: boolean;
  /** Index of the item open by default. Pass null to start all closed. */
  defaultOpen?: number | null;
  className?: string;
}

export default function Accordion({
  items,
  numbered = true,
  defaultOpen = 0,
  className = "",
}: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen);

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className={`overflow-hidden rounded-xl border transition-all duration-300 ${
              isOpen
                ? "border-brand-gold/40 shadow-brand-gold/5 bg-white shadow-lg"
                : "hover:border-brand-gold/30 border-gray-200 bg-white"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-4">
                {numbered && (
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors duration-300 ${
                      isOpen ? "bg-brand-gold text-brand-navy" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {idx + 1}
                  </span>
                )}
                <span
                  className={`text-base font-bold transition-colors duration-200 ${
                    isOpen ? "text-navy" : "text-gray-700"
                  }`}
                >
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={`text-brand-gold size-5 shrink-0 transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* CSS grid trick — no JS height measurement needed */}
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-gray-100 px-6 pt-4 pb-6">
                  <p className={`text-sm leading-7 text-gray-600 ${numbered ? "pl-12" : ""}`}>
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
