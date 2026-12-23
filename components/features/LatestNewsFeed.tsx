"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import SavedStoriesButton from "@/components/features/SavedStoriesButton";
import type { NewsArticle } from "@/services/api/news";

interface LatestNewsFeedProps {
  articles: NewsArticle[];
  initialCount?: number;
}

export default function LatestNewsFeed({ articles, initialCount = 6 }: LatestNewsFeedProps) {
  const [expanded, setExpanded] = useState(false);

  if (articles.length === 0) return null;

  const canExpand = articles.length > initialCount;
  const visible = expanded ? articles : articles.slice(0, initialCount);

  return (
    <div>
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

      <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 xl:grid-cols-1">
        {visible.map((article) => (
          <article
            key={article.documentId}
            className="border-editorial-border border-b py-4 first:pt-2 last:border-b-0"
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
        ))}
      </div>

      {canExpand && (
        <div className="border-editorial-border mt-2 border-t pt-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="text-brand-navy hover:text-brand-bronze inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline"
          >
            <span>
              {expanded
                ? "Show fewer stories"
                : `Show ${articles.length - initialCount} more latest`}
            </span>
            {expanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}
