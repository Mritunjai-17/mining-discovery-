"use client";

import { useState } from "react";
import CategorySection from "@/components/features/CategorySection";
import type { CategoryWithArticles } from "@/services/api/news";

interface CategoryExplorerProps {
  categories: CategoryWithArticles[];
}

export default function CategoryExplorer({ categories }: CategoryExplorerProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");

  if (categories.length === 0) return null;

  const displayedCategories =
    selectedSlug === "all"
      ? categories
      : categories.filter((c) => c.category.slug === selectedSlug);

  return (
    <div className="mt-8">
      {categories.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter homepage news sectors"
          className="scrollbar-hide border-editorial-border flex items-center gap-5 overflow-x-auto border-b"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedSlug === "all"}
            onClick={() => setSelectedSlug("all")}
            className={`shrink-0 border-b-2 pb-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
              selectedSlug === "all"
                ? "border-brand-gold text-brand-navy"
                : "text-editorial-secondary hover:text-brand-navy border-transparent"
            }`}
          >
            All Sectors
          </button>
          {categories.map((cat) => {
            const isSelected = selectedSlug === cat.category.slug;
            return (
              <button
                key={cat.category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedSlug(cat.category.slug)}
                className={`shrink-0 border-b-2 pb-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                  isSelected
                    ? "border-brand-gold text-brand-navy"
                    : "text-editorial-secondary hover:text-brand-navy border-transparent"
                }`}
              >
                {cat.category.category}
              </button>
            );
          })}
        </div>
      )}

      <div className="divide-editorial-border divide-y">
        {displayedCategories.map((cat, index) => (
          <CategorySection
            key={cat.category.id}
            categoryName={cat.category.category}
            categorySlug={cat.category.slug}
            articles={cat.articles}
            variant={index % 2 === 1 ? "grid" : "split"}
          />
        ))}
      </div>
    </div>
  );
}
