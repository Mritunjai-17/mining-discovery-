"use client";

import { useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, CalendarDays, User } from "lucide-react";
import { useInfiniteFeed } from "@/hooks/useInfiniteFeed";
import DocumentCard from "@/components/ui/DocumentCard";

import { fetchMoreArticles } from "@/app/actions/news";
import {
  fetchMoreCeoProfiles,
  fetchMoreCompanyProfiles,
  fetchMoreNewsletters,
} from "@/app/actions/documents";

function ArticleRow({ article, displayCategory, activeCategorySlug }: { article: FeedArticle; displayCategory?: string; activeCategorySlug?: string }) {
  const linkHref = activeCategorySlug ? `/news/${article.slug}?category=${activeCategorySlug}` : `/news/${article.slug}`;

  return (
    <article className="group grid grid-cols-1 gap-5 border-b border-gray-100 py-7 last:border-b-0 sm:grid-cols-[180px_1fr]">
      <Link href={linkHref} className="block shrink-0">
        <div className="relative h-40 w-full overflow-hidden rounded-lg bg-gray-100 sm:h-36">
          {article.image ? (
            <Image
              src={article.image}
              alt={article.title}
              fill
              unoptimized
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, 180px"
            />
          ) : (
            <div className="h-full w-full bg-gray-100" />
          )}
        </div>
      </Link>

      <div className="flex min-w-0 flex-col justify-between">
        <div>
          <span className="text-brand-bronze mb-2 inline-block text-[10px] font-black tracking-widest uppercase">
            {displayCategory || article.category}
          </span>
          <h3 className="text-navy group-hover:text-coral text-base leading-snug font-bold transition-colors">
            <Link href={linkHref}>{article.title}</Link>
          </h3>
          {article.excerpt && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600">
              {article.excerpt}
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold tracking-wide text-gray-600 uppercase">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {article.date}
          </span>
          <span className="flex items-center gap-1">
            <User className="size-3.5" />
            {article.author || "Mining Discovery"}
          </span>
        </div>
      </div>
    </article>
  );
}

export type FeedType = "article" | "ceo" | "company" | "newsletter";

export interface FeedArticle {
  id: number;
  documentId: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  category: string;
}

export interface FeedProfile {
  id: number;
  documentId: string;
  name?: string;
  title?: string;
  designation?: string;
  bio?: string | null;
  coverImage?: string | null;
  headshot?: string | null;
  pdfUrl?: string | null;
}

export interface FeedNewsletter {
  id: number;
  documentId: string;
  title: string;
  description?: string | null;
  coverImage?: string | null;
  pdfUrl?: string | null;
  category?: string;
}

export type FeedItem = FeedArticle | FeedProfile | FeedNewsletter;

export interface InfiniteFeedProps {
  type: FeedType;
  initialItems: FeedItem[];
  initialTotal: number;
  initialPageCount: number;
  categorySlug?: string;
  categoryName?: string;
  gridClassName?: string;
}

const PAGE_SIZE_ARTICLE = 10;
const PAGE_SIZE_DOC = 12;

export default function InfiniteFeed({
  type,
  initialItems,
  initialTotal,
  initialPageCount,
  categorySlug,
  categoryName,
  gridClassName = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8",
}: InfiniteFeedProps) {
  const fetchFn = useCallback(
    async (page: number) => {
      if (type === "article") {
        const res = await fetchMoreArticles(page, PAGE_SIZE_ARTICLE, categorySlug);
        return { items: res.articles, pageCount: res.pageCount };
      } else if (type === "ceo") {
        const res = await fetchMoreCeoProfiles(page, PAGE_SIZE_DOC);
        return { items: res.profiles, pageCount: res.pageCount };
      } else if (type === "company") {
        const res = await fetchMoreCompanyProfiles(page, PAGE_SIZE_DOC);
        return { items: res.profiles, pageCount: res.pageCount };
      } else {
        const res = await fetchMoreNewsletters(page, PAGE_SIZE_DOC, categorySlug);
        return { items: res.newsletters, pageCount: res.pageCount };
      }
    },
    [type, categorySlug]
  );

  const { items, loading, hasMore, sentinelRef } = useInfiniteFeed(
    initialItems,
    initialPageCount,
    fetchFn,
    [type, categorySlug]
  );

  if (items.length === 0) {
    if (type === "article") {
      return (
        <p className="py-12 text-center text-sm text-gray-600">
          No articles found for this category.
        </p>
      );
    }
    return null;
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-bold tracking-widest text-gray-600 uppercase">
          {initialTotal} item{initialTotal !== 1 ? "s" : ""}
        </span>
      </div>

      {type === "article" ? (
        items.map((item) => <ArticleRow key={item.id} article={item as FeedArticle} displayCategory={categoryName} activeCategorySlug={categorySlug} />)
      ) : (
        <div className={gridClassName}>
          {items.map((item) => {
            if (type === "ceo") {
              const profile = item as FeedProfile;
              return (
                <DocumentCard
                  key={profile.id}
                  title={profile.name ?? ""}
                  subtitle={profile.designation}
                  description={profile.bio ?? undefined}
                  image={profile.coverImage ?? undefined}
                  headshot={profile.headshot ?? undefined}
                  pdfUrl={profile.pdfUrl ?? undefined}
                  href={`/ceo-profiles/${profile.documentId}`}
                />
              );
            } else if (type === "company") {
              const profile = item as FeedProfile;
              return (
                <DocumentCard
                  key={profile.id}
                  title={profile.title ?? ""}
                  description={profile.bio ?? undefined}
                  image={profile.coverImage ?? undefined}
                  pdfUrl={profile.pdfUrl ?? undefined}
                  href={`/company-profiles/${profile.documentId}`}
                />
              );
            } else if (type === "newsletter") {
              const newsletter = item as FeedNewsletter;
              return (
                <DocumentCard
                  key={newsletter.id}
                  title={newsletter.title}
                  description={newsletter.description ?? undefined}
                  image={newsletter.coverImage ?? undefined}
                  pdfUrl={newsletter.pdfUrl ?? undefined}
                  badge={newsletter.category}
                  isNewsletter={true}
                  href={`/newsletter/${newsletter.documentId}`}
                />
              );
            }
            return null;
          })}
        </div>
      )}

      {/* IntersectionObserver sentinel */}
      <div ref={sentinelRef} className="h-1 py-4" aria-hidden />

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10">
          <Loader2 className="text-coral size-5 animate-spin" />
          <span className="text-sm font-medium text-gray-600">Loading more…</span>
        </div>
      )}

      {!hasMore && items.length > 0 && (
        <div className="flex items-center gap-4 py-10">
          <div className="h-px flex-1 bg-gray-100" />
          <span className="shrink-0 text-[10px] font-black tracking-[0.3em] text-gray-300 uppercase">
            You&apos;re all caught up
          </span>
          <div className="h-px flex-1 bg-gray-100" />
        </div>
      )}
    </div>
  );
}
