"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import type { NewsArticle } from "@/services/api/news";

interface FeaturedCarouselProps {
  slides: NewsArticle[];
  relatedPool?: NewsArticle[];
}

export default function FeaturedCarousel({ slides, relatedPool = [] }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const active = slides[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  };

  // Pick up to 3 genuine related stories in the same category (excluding active)
  const sameCategoryRelated = relatedPool.filter(
    (item) => item.documentId !== active.documentId && item.categorySlug === active.categorySlug
  );
  const relatedLinks = sameCategoryRelated.slice(0, 3);

  return (
    <article className="pb-6">
      <div className="text-brand-bronze mb-1.5 flex items-center gap-2 text-xs font-semibold">
        <Link href={`/news?category=${active.categorySlug}`} className="hover:underline">
          {active.category}
        </Link>
      </div>

      <h2 className="text-editorial-text text-[26px] leading-[1.22] font-bold tracking-tight sm:text-[32px] xl:text-[34px]">
        <Link
          href={`/news/${active.slug}`}
          className="hover:text-brand-navy transition-colors hover:underline"
        >
          {active.title}
        </Link>
      </h2>

      <div className="text-editorial-meta mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px]">
        {active.date && <time>{active.date}</time>}
        {active.author && (
          <>
            <span aria-hidden="true">·</span>
            <span>By {active.author}</span>
          </>
        )}
        {active.readTime && (
          <>
            <span aria-hidden="true">·</span>
            <span>{active.readTime}</span>
          </>
        )}
      </div>

      <Link
        href={`/news/${active.slug}`}
        className="group bg-editorial-surface mt-3.5 block overflow-hidden rounded-[2px]"
      >
        <div className="relative aspect-[3/2] w-full overflow-hidden">
          <OptimizedImage
            src={active.image}
            alt={active.title}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 62vw, 48vw"
            priority
          />
        </div>
      </Link>

      {slides.length > 1 && (
        <div
          className="border-editorial-border mt-3 flex items-center justify-center gap-4 border-b pb-3"
          role="region"
          aria-label="Featured stories navigation"
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous featured story"
            className="text-editorial-secondary hover:bg-editorial-surface hover:text-editorial-text inline-flex size-8 items-center justify-center rounded-sm transition-colors"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {slides.map((slide, index) => {
              const isCurrent = index === safeIndex;
              return (
                <button
                  key={slide.documentId}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show featured story ${index + 1}: ${slide.title}`}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`inline-flex size-7 items-center justify-center border-b-2 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "border-brand-gold text-brand-navy"
                      : "text-editorial-meta hover:text-editorial-text border-transparent"
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next featured story"
            className="text-editorial-secondary hover:bg-editorial-surface hover:text-editorial-text inline-flex size-8 items-center justify-center rounded-sm transition-colors"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      {active.excerpt && (
        <p className="text-editorial-secondary mt-3.5 text-[15px] leading-[1.6]">
          {active.excerpt}
        </p>
      )}

      {relatedLinks.length > 0 && (
        <ul className="mt-3.5 space-y-1.5">
          {relatedLinks.map((item) => (
            <li key={item.documentId} className="flex items-start gap-2 text-sm">
              <span aria-hidden="true" className="text-brand-bronze mt-0.5">
                •
              </span>
              <Link
                href={`/news/${item.slug}`}
                className="text-editorial-text leading-snug font-medium hover:underline"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
