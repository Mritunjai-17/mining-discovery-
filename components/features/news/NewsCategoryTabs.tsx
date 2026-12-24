"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Container from "@/components/features/news/NewsContainer";
import type { NewsCategory } from "@/services/api/news";

interface NewsCategoryTabsProps {
  categories: NewsCategory[];
  activeSlug: string | undefined;
  basePath?: string;
  allLabel?: string;
}

/**
 * Refined sticky horizontal category navigation bar for /news.
 * Features uppercase editorial tracking, metallic gold active underline,
 * smooth horizontal scrolling, and accessible edge paging controls.
 */
export default function NewsCategoryTabs({
  categories,
  activeSlug,
  basePath = "/news",
  allLabel = "All News",
}: NewsCategoryTabsProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateChevrons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateChevrons();
    activeRef.current?.scrollIntoView({ inline: "center", block: "nearest" });
    window.addEventListener("resize", updateChevrons);
    return () => window.removeEventListener("resize", updateChevrons);
  }, [updateChevrons, activeSlug, categories.length]);

  const page = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.65, behavior: "smooth" });
  };

  const tabBase =
    "relative shrink-0 border-b-2 px-1 py-3.5 text-xs font-semibold tracking-wider whitespace-nowrap uppercase transition-colors duration-200";
  const tabActive = "border-brand-gold text-brand-navy";
  const tabInactive = "border-transparent text-editorial-secondary hover:text-brand-navy";

  return (
    <nav
      aria-label="News categories"
      className="bg-news-paper border-news-rule sticky top-[72px] z-30 border-b"
    >
      <Container>
        <div className="relative">
          <div
            ref={scrollerRef}
            onScroll={updateChevrons}
            className="scrollbar-hide flex items-center gap-6 overflow-x-auto overscroll-x-contain sm:gap-7"
          >
            <Link
              href={basePath}
              ref={!activeSlug ? activeRef : undefined}
              aria-current={!activeSlug ? "page" : undefined}
              className={`${tabBase} ${!activeSlug ? tabActive : tabInactive}`}
            >
              {allLabel}
            </Link>

            {categories.map((cat) => {
              const isActive = activeSlug === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`${basePath}?category=${cat.slug}`}
                  ref={isActive ? activeRef : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={`${tabBase} ${isActive ? tabActive : tabInactive}`}
                >
                  {cat.category}
                </Link>
              );
            })}

            {categories.length === 0 && (
              <span className="text-news-meta py-3.5 text-xs">
                Categories are temporarily unavailable.
              </span>
            )}
          </div>

          {canLeft && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center">
              <div className="news-fade-left pointer-events-none absolute inset-y-0 left-0 w-16" />
              <button
                type="button"
                onClick={() => page(-1)}
                aria-label="Scroll categories left"
                className="border-news-rule text-brand-navy hover:border-brand-gold hover:text-brand-bronze pointer-events-auto relative flex size-7 items-center justify-center rounded-sm border bg-white shadow-xs transition-colors"
              >
                <ChevronLeft className="size-4" />
              </button>
            </div>
          )}

          {canRight && (
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center">
              <div className="news-fade-right pointer-events-none absolute inset-y-0 right-0 w-16" />
              <button
                type="button"
                onClick={() => page(1)}
                aria-label="Scroll categories right"
                className="border-news-rule text-brand-navy hover:border-brand-gold hover:text-brand-bronze pointer-events-auto relative flex size-7 items-center justify-center rounded-sm border bg-white shadow-xs transition-colors"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>
      </Container>
    </nav>
  );
}
