"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import OptimizedImage from "./ui/OptimizedImage";
import type { NewsArticle } from "@/services/api/news";

interface EditorCardData {
  slug: string;
  image: string;
  category: string;
  title: string;
  date: string;
  readTime: string;
  excerpt?: string;
  hasVideo?: boolean;
}

interface EditorsPicksProps {
  articles?: NewsArticle[];
}

function EditorCard({
  slug,
  image,
  category,
  title,
  date,
  readTime,
  excerpt,
  hasVideo,
  isLast = false,
}: EditorCardData & { isLast?: boolean }) {
  return (
    <article
      className={`group lg:border-editorial-border flex flex-col lg:border-r lg:pr-6 ${
        isLast ? "lg:border-r-0 lg:pr-0" : ""
      }`}
    >
      <Link
        href={slug ? `/news/${slug}` : "/"}
        className="relative aspect-[3/2] w-full overflow-hidden rounded-[4px] bg-white"
      >
        <OptimizedImage
          src={image}
          alt={title}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {hasVideo && (
          <div className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-sm">
            <Play className="text-brand-navy ml-0.5 size-4" fill="currentColor" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-3.5">
        <span className="text-brand-bronze text-xs font-semibold">{category}</span>
        <h3 className="text-editorial-text mt-1 line-clamp-2 text-[17px] leading-[1.35] font-bold">
          <Link href={slug ? `/news/${slug}` : "/"} className="group-hover:underline">
            {title}
          </Link>
        </h3>
        {excerpt && (
          <p className="text-editorial-secondary mt-2 line-clamp-2 flex-1 text-sm leading-relaxed">
            {excerpt}
          </p>
        )}
        <div className="text-editorial-meta mt-2.5 flex flex-wrap items-center gap-x-2 text-xs">
          {date && <time>{date}</time>}
          {readTime && (
            <>
              <span aria-hidden="true">·</span>
              <span>{readTime}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default function EditorsPicks({ articles = [] }: EditorsPicksProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!articles || articles.length === 0) {
    return null;
  }

  const mappedArticles: EditorCardData[] = articles.map((a) => ({
    slug: a.slug,
    image: a.image,
    category: a.category,
    title: a.title,
    date: a.date,
    readTime: a.readTime,
    excerpt: a.excerpt,
  }));

  const canPaginate = mappedArticles.length > 4;
  const visibleArticles = canPaginate
    ? mappedArticles.slice(currentIndex, currentIndex + 4)
    : mappedArticles;

  const handlePrev = () => {
    if (!canPaginate) return;
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : mappedArticles.length - 4));
  };

  const handleNext = () => {
    if (!canPaginate) return;
    setCurrentIndex((prev) => (prev < mappedArticles.length - 4 ? prev + 1 : 0));
  };

  return (
    <section
      id="editors-picks"
      className="border-editorial-border bg-editorial-surface w-full border-y py-12"
    >
      <div className="homepage-container">
        <div className="border-editorial-border mb-7 flex items-center justify-between gap-4 border-b pb-3">
          <h2 className="text-brand-navy text-2xl font-bold tracking-tight sm:text-[26px]">
            Editor&apos;s <span className="text-brand-bronze">Picks</span>
          </h2>

          {canPaginate && (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                className="border-editorial-border text-editorial-text hover:border-brand-navy hover:text-brand-navy flex size-8 items-center justify-center rounded-sm border bg-white transition-colors"
                aria-label="Previous Editor's Picks"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="border-editorial-border text-editorial-text hover:border-brand-navy hover:text-brand-navy flex size-8 items-center justify-center rounded-sm border bg-white transition-colors"
                aria-label="Next Editor's Picks"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleArticles.map((article, index) => (
            <EditorCard
              key={article.slug || index}
              {...article}
              isLast={index === visibleArticles.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
