"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Container from "@/components/ui/Container";
import type { NewsCategory } from "@/services/api/news";

interface CategoryTabBarProps {
  /** List of categories to render as tabs. */
  categories: NewsCategory[];
  /** The currently active category slug (undefined = "All"). */
  activeSlug: string | undefined;
  /** The page route this bar lives on, e.g. "/news" or "/newsletter". */
  basePath: string;
  /** Label for the "show everything" tab. Defaults to "All". */
  allLabel?: string;
}

/**
 * Sticky horizontal category bar, Pinterest-style: a single scrollable row of
 * plain-text tabs, the active one underlined, with edge fades and chevron
 * paging controls when the row overflows. Used on /news and /newsletter.
 */
export default function CategoryTabBar({
  categories,
  activeSlug,
  basePath,
  allLabel = "All",
}: CategoryTabBarProps) {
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
    // Bring the active tab into view when landing on a deep category link
    activeRef.current?.scrollIntoView({ inline: "center", block: "nearest" });
    window.addEventListener("resize", updateChevrons);
    return () => window.removeEventListener("resize", updateChevrons);
  }, [updateChevrons, activeSlug]);

  const page = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const tabBase =
    "shrink-0 border-b-2 pb-1.5 pt-2 text-sm font-semibold whitespace-nowrap transition-colors";
  const tabActive = "border-navy text-navy";
  const tabInactive = "border-transparent text-gray-700 hover:text-navy";

  return (
    <section
      aria-label="Category filter"
      className="sticky top-[72px] z-30 border-b border-gray-200 bg-white shadow-sm"
    >
      <Container className="relative">
        <div
          ref={scrollerRef}
          onScroll={updateChevrons}
          className="scrollbar-hide flex items-center gap-8 overflow-x-auto overscroll-x-contain py-2"
        >
          <Link
            href={basePath}
            ref={!activeSlug ? activeRef : undefined}
            className={`${tabBase} ${!activeSlug ? tabActive : tabInactive}`}
          >
            {allLabel}
          </Link>

          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`${basePath}?category=${cat.slug}`}
              ref={activeSlug === cat.slug ? activeRef : undefined}
              className={`${tabBase} ${activeSlug === cat.slug ? tabActive : tabInactive}`}
            >
              {cat.category}
            </Link>
          ))}
        </div>

        {/* Edge fades + chevrons, only when there is overflow in that
            direction. Zero-alpha white hex, not `transparent`, to avoid the
            iOS Safari grey-fade bug. */}
        {canLeft && (
          <div className="absolute inset-y-0 left-0 flex items-center">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-white to-[#ffffff00]" />
            <button
              type="button"
              onClick={() => page(-1)}
              aria-label="Scroll categories left"
              className="text-navy relative flex size-8 items-center justify-center rounded-full bg-white shadow-md transition-colors hover:bg-gray-50"
            >
              <ChevronLeft className="size-5" />
            </button>
          </div>
        )}
        {canRight && (
          <div className="absolute inset-y-0 right-0 flex items-center">
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-white to-[#ffffff00]" />
            <button
              type="button"
              onClick={() => page(1)}
              aria-label="Scroll categories right"
              className="text-navy relative flex size-8 items-center justify-center rounded-full bg-white shadow-md transition-colors hover:bg-gray-50"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}
