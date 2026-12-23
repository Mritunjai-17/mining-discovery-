"use client";

import { useState, useEffect } from "react";
import { FileText, Target, Lightbulb, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

interface TOCSection {
  id: string;
  title: string;
  icon?: React.ReactNode;
}

interface TableOfContentsProps {
  sections: TOCSection[];
}

const defaultSections: TOCSection[] = [
  { id: "introduction", title: "Introduction", icon: <FileText size={12} /> },
  { id: "strategic-drill-campaign", title: "Strategic Drill Campaign", icon: <Target size={12} /> },
  { id: "key-thesis", title: "Key Thesis", icon: <Lightbulb size={12} /> },
  { id: "financial-analysis", title: "Financial Analysis", icon: <TrendingUp size={12} /> },
  { id: "risk-assessment", title: "Risk Assessment", icon: <AlertTriangle size={12} /> },
  { id: "conclusion", title: "Conclusion", icon: <CheckCircle size={12} /> },
];

export default function TableOfContents({ sections = defaultSections }: TableOfContentsProps) {
  const [activeSection, setActiveSection] = useState(sections[0]?.id || "");

  useEffect(() => {
    // IntersectionObserver instead of a scroll listener: reading offsetTop on
    // every scroll event forces a synchronous layout flush, which stutters
    // iOS Safari's off-main-thread scrolling on long articles.
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = sections.find((s) => visible.has(s.id));
        if (first) setActiveSection(first.id);
      },
      { rootMargin: "-150px 0px -60% 0px" }
    );
    const observed = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    observed.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav>
      <div className="border-r border-gray-100 pr-6">
        <div className="mb-6">
          <h2 className="text-brand-ink text-sm font-bold">TABLE OF CONTENTS</h2>
          <p className="mt-1 text-xs tracking-wider text-gray-600 uppercase">Article Sections</p>
        </div>

        <ul className="space-y-4">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => handleClick(section.id)}
                  className={`flex w-full items-start gap-2 border-l-2 pl-4 text-left text-xs tracking-wider uppercase transition-colors ${
                    isActive
                      ? "border-brand-ink text-brand-ink font-semibold"
                      : "hover:text-brand-ink border-transparent text-gray-600"
                  }`}
                >
                  {section.icon && (
                    <span className={`mt-0.5 shrink-0 ${isActive ? "text-brand-ink" : "text-gray-600"}`}>
                      {section.icon}
                    </span>
                  )}
                  <span className="line-clamp-3 text-ellipsis break-words leading-relaxed">
                    {section.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
