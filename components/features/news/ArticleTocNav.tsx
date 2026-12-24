"use client";

import { useState, useEffect } from "react";
import type { TOCItem } from "@/lib/toc";

interface ArticleTocNavProps {
  items: TOCItem[];
}

/**
 * Refined sticky Table of Contents for editorial articles.
 * Uses IntersectionObserver to avoid scroll-layout thrashing.
 */
export default function ArticleTocNav({ items }: ArticleTocNavProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = items.find((item) => visible.has(item.id));
        if (first) setActiveId(first.id);
      },
      { rootMargin: "-140px 0px -60% 0px" }
    );

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav aria-label="In this article">
      <div className="border-news-rule border-b pb-2.5">
        <h2 className="text-brand-navy text-xs font-bold tracking-widest uppercase">
          In This Story
        </h2>
      </div>
      <ul className="border-news-rule mt-3 space-y-1 border-l">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleJump(item.id)}
                className={`-ml-px block w-full border-l-2 py-1.5 pl-3.5 text-left text-xs leading-relaxed transition-colors ${
                  isActive
                    ? "border-brand-gold text-brand-navy font-semibold"
                    : "text-news-meta hover:text-brand-navy border-transparent"
                }`}
              >
                <span className="line-clamp-2">{item.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
