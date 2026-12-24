"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import SavedStoriesButton from "@/components/features/SavedStoriesButton";
import type { NewsArticle } from "@/services/api/news";

interface LatestNewsFeedProps {
  articles: NewsArticle[];
  initialCount?: number;
  /**
   * Desktop three-column layout only: show as many whole stories as fit the
   * height set by the neighbouring columns, so the column is neither cut short
   * (empty space underneath) nor taller than the rest of the row. The parent
   * must be `position: relative` and stretched to the row height.
   */
  fillColumn?: boolean;
}

const DESKTOP_QUERY = "(min-width: 1280px)";
/** Upper bound on stories rendered for the fill measurement. */
const MAX_FILL_ITEMS = 24;
/** Most extra space (px) added between stories to even out the column. */
const MAX_FILL_GAP = 20;

export default function LatestNewsFeed({
  articles,
  initialCount = 6,
  fillColumn = false,
}: LatestNewsFeedProps) {
  const [expanded, setExpanded] = useState(false);
  // Stories that fit the column on desktop; null until measured / off desktop.
  const [fit, setFit] = useState<{ count: number; height: number; gap: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const filling = fillColumn && !expanded;

  useEffect(() => {
    if (!filling) return;
    const root = rootRef.current;
    const list = listRef.current;
    if (!root || !list) return;

    const desktop = window.matchMedia(DESKTOP_QUERY);

    const measure = () => {
      if (!desktop.matches) {
        setFit(null);
        return;
      }
      const footerHeight = footerRef.current ? footerRef.current.offsetHeight + 8 : 0;
      const available = root.clientHeight - list.offsetTop - footerHeight;
      // Sum item heights (not offsets) so the result is independent of the
      // row gap applied below.
      let count = 0;
      let used = 0;
      for (const item of Array.from(list.children) as HTMLElement[]) {
        if (used + item.offsetHeight > available) break;
        count += 1;
        used += item.offsetHeight;
      }
      // Share the leftover space between the stories so the column ends level
      // with its neighbours; capped so the rhythm stays tight.
      const gap =
        count > 1 ? Math.min(MAX_FILL_GAP, Math.floor((available - used) / (count - 1))) : 0;
      const height = used + gap * Math.max(count - 1, 0);
      setFit((prev) =>
        prev && prev.count === count && prev.height === height && prev.gap === gap
          ? prev
          : { count, height, gap }
      );
    };

    // ResizeObserver reports once on observe(), which covers the first measure.
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    desktop.addEventListener("change", measure);

    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", measure);
    };
  }, [filling, articles.length]);

  if (articles.length === 0) return null;

  // Collapsed count: measured on desktop when filling, otherwise the default.
  const collapsedCount = filling && fit ? fit.count : Math.min(initialCount, articles.length);
  const canExpand = articles.length > collapsedCount;
  const rendered = expanded ? articles : articles.slice(0, filling ? MAX_FILL_ITEMS : initialCount);

  return (
    <div ref={rootRef} className={filling ? "xl:absolute xl:inset-0 xl:flex xl:flex-col" : ""}>
      <div className="border-editorial-border flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
        <h2 className="text-brand-navy text-[21px] font-bold tracking-tight">
          Latest <span className="text-brand-bronze">News</span>
        </h2>
        <div className="flex items-center gap-2.5">
          <SavedStoriesButton />
          <Link
            href="/news"
            className="text-editorial-secondary hover:text-brand-navy text-xs font-semibold hover:underline"
          >
            All
          </Link>
        </div>
      </div>

      <div
        ref={listRef}
        style={filling && fit ? { maxHeight: fit.height, rowGap: fit.gap } : undefined}
        className={`relative grid grid-cols-1 md:grid-cols-2 md:gap-x-8 xl:grid-cols-1 ${
          filling ? "xl:min-h-0 xl:content-start xl:overflow-hidden" : ""
        }`}
      >
        {rendered.map((article, index) => {
          // Extra stories exist only for the desktop fill; elsewhere they stay
          // behind "Show more". Stories past the measured fit are kept out of
          // view, focus order and the accessibility tree.
          const desktopOnly = !expanded && index >= initialCount;
          const beyondFit = !expanded && filling && index >= collapsedCount;
          return (
            <article
              key={article.documentId}
              inert={beyondFit}
              className={`border-editorial-border border-b py-4 first:pt-2 last:border-b-0 ${
                desktopOnly ? "hidden xl:block" : ""
              } ${beyondFit ? "xl:invisible" : ""}`}
            >
              <Link
                href={`/news?category=${article.categorySlug}`}
                className="text-brand-bronze text-xs font-semibold hover:underline"
              >
                {article.category}
              </Link>
              <h3 className="text-editorial-text mt-1 text-[16px] leading-[1.4] font-bold">
                <Link href={`/news/${article.slug}`} className="hover:underline">
                  {article.title}
                </Link>
              </h3>
              {article.date && (
                <time className="text-editorial-meta mt-1.5 block text-xs">{article.date}</time>
              )}
            </article>
          );
        })}
      </div>

      {(canExpand || expanded) && (
        <div ref={footerRef} className="border-editorial-border mt-2 border-t pt-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="text-brand-navy hover:text-brand-bronze inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline"
          >
            <span>
              {expanded
                ? "Show fewer stories"
                : `Show ${articles.length - collapsedCount} more latest`}
            </span>
            {expanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}
