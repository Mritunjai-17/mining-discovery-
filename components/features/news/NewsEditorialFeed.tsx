"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Loader2, RefreshCw } from "lucide-react";
import { useInfiniteFeed } from "@/hooks/useInfiniteFeed";
import { fetchMoreArticles } from "@/app/actions/news";
import ArticleImage from "@/components/features/news/ArticleImage";
import StoryActions from "@/components/features/StoryActions";
import { unescapeHTML } from "@/lib/toc";
import type { NewsArticle } from "@/services/api/news";

interface NewsEditorialFeedProps {
  initialArticles: NewsArticle[];
  initialTotal: number;
  initialPageCount: number;
  categorySlug?: string;
  categoryName?: string;
  totalLabel?: string;
  hasHeroItems?: boolean;
  /** Stories already shown above the feed, so later pages never repeat them. */
  heroArticles?: NewsArticle[];
}

const PAGE_SIZE_ARTICLE = 10;
/** Pages loaded on scroll before the reader is offered a "Load more" button. */
const MAX_AUTO_PAGES = 2;
const NO_ARTICLES: NewsArticle[] = [];

/** Some stories are entered twice in the CMS under different ids. */
const getStoryKey = (article: NewsArticle) => `${article.slug}|${article.date}`;

function EndOfNews() {
  const backToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  };

  return (
    <div className="py-10 text-center">
      <div className="flex items-center gap-4">
        <div className="bg-news-rule h-px flex-1" />
        <p className="text-news-meta shrink-0 text-xs font-semibold tracking-widest uppercase">
          End of news
        </p>
        <div className="bg-news-rule h-px flex-1" />
      </div>
      <button type="button" onClick={backToTop} className={`${feedButton} mt-5`}>
        <ArrowUp className="size-3.5" aria-hidden="true" />
        Back to top
      </button>
    </div>
  );
}

const feedButton =
  "border-news-rule-strong text-brand-navy hover:border-brand-gold inline-flex items-center gap-1.5 rounded-xs border bg-white px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors";

function getHref(slug: string, categorySlug?: string): string {
  return categorySlug ? `/news/${slug}?category=${categorySlug}` : `/news/${slug}`;
}

function cleanText(raw: string | null | undefined): string {
  if (!raw) return "";
  return unescapeHTML(raw)
    .replace(/<[^>]+>/g, "")
    .trim();
}

function FeatureStoryCard({
  article,
  displayCategory,
  activeCategorySlug,
}: {
  article: NewsArticle;
  displayCategory?: string;
  activeCategorySlug?: string;
}) {
  const title = cleanText(article.title);
  const excerpt = cleanText(article.excerpt);
  const href = getHref(article.slug, activeCategorySlug);
  const categoryLabel = displayCategory || article.category;

  return (
    <article className="group border-news-rule border-b py-8 first:pt-2">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
        <Link
          href={href}
          className="bg-news-surface relative block aspect-[16/10] w-full overflow-hidden rounded-xs md:col-span-6"
        >
          <ArticleImage
            src={article.image}
            alt={title}
            sizes="(max-width: 768px) 100vw, 38vw"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <div className="flex flex-col md:col-span-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <Link
              href={`/news?category=${article.categorySlug}`}
              className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-widest uppercase transition-colors sm:text-[13px]"
            >
              {categoryLabel}
            </Link>
            {article.date && (
              <>
                <span className="text-news-rule-strong" aria-hidden="true">
                  /
                </span>
                <time className="text-news-meta text-xs sm:text-[13px]">{article.date}</time>
              </>
            )}
          </div>

          <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-2 text-xl leading-[1.22] font-semibold tracking-tight text-balance transition-colors sm:text-[1.375rem] xl:text-2xl">
            <Link href={href}>{title}</Link>
          </h3>

          {excerpt && (
            <p className="text-news-muted mt-3 line-clamp-3 text-sm leading-relaxed xl:text-base">
              {excerpt}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-news-meta flex flex-wrap items-center gap-x-2 text-xs">
              {article.author && <span>By {article.author}</span>}
              {article.author && article.readTime && <span aria-hidden="true">·</span>}
              {article.readTime && <span>{article.readTime}</span>}
            </div>
            <StoryActions
              compact
              story={{
                slug: article.slug,
                title,
                category: categoryLabel,
                date: article.date,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

function HorizontalStoryCard({
  article,
  displayCategory,
  activeCategorySlug,
}: {
  article: NewsArticle;
  displayCategory?: string;
  activeCategorySlug?: string;
}) {
  const title = cleanText(article.title);
  const excerpt = cleanText(article.excerpt);
  const href = getHref(article.slug, activeCategorySlug);
  const categoryLabel = displayCategory || article.category;

  return (
    <article className="group border-news-rule border-b py-7 first:pt-2">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-start sm:gap-6 xl:grid-cols-[minmax(0,1fr)_280px] xl:gap-8">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <Link
              href={`/news?category=${article.categorySlug}`}
              className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-wider uppercase transition-colors sm:text-[13px]"
            >
              {categoryLabel}
            </Link>
            {article.date && (
              <>
                <span className="text-news-rule-strong" aria-hidden="true">
                  /
                </span>
                <time className="text-news-meta text-xs sm:text-[13px]">{article.date}</time>
              </>
            )}
          </div>

          <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-1.5 text-lg leading-[1.26] font-semibold tracking-tight transition-colors sm:text-xl xl:text-[1.375rem]">
            <Link href={href}>{title}</Link>
          </h3>

          {excerpt && (
            <p className="text-news-muted mt-2 line-clamp-2 max-w-3xl text-sm leading-relaxed xl:text-[15px]">
              {excerpt}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-news-meta flex flex-wrap items-center gap-x-2 text-xs">
              {article.author && <span>By {article.author}</span>}
            </div>
            <StoryActions
              compact
              story={{
                slug: article.slug,
                title,
                category: categoryLabel,
                date: article.date,
              }}
            />
          </div>
        </div>

        <Link
          href={href}
          className="bg-news-surface relative block aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xs"
        >
          <ArticleImage
            src={article.image}
            alt={title}
            fallbackVariant="compact"
            sizes="(max-width: 640px) 100vw, 280px"
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
      </div>
    </article>
  );
}

function EditorialBriefPair({
  articles,
  displayCategory,
  activeCategorySlug,
}: {
  articles: NewsArticle[];
  displayCategory?: string;
  activeCategorySlug?: string;
}) {
  return (
    <div className="bg-news-surface border-news-rule md:divide-news-rule my-6 grid grid-cols-1 gap-6 border-y px-5 py-6 md:grid-cols-2 md:gap-0 md:divide-x md:px-6">
      {articles.map((article, idx) => {
        const title = cleanText(article.title);
        const excerpt = cleanText(article.excerpt);
        const href = getHref(article.slug, activeCategorySlug);
        const categoryLabel = displayCategory || article.category;

        return (
          <article
            key={article.id}
            className={`group flex flex-col justify-between ${idx === 0 ? "md:pr-6" : "md:pl-6"}`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-brand-gold size-1.5 shrink-0 rounded-full" aria-hidden="true" />
                <Link
                  href={`/news?category=${article.categorySlug}`}
                  className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-widest uppercase transition-colors sm:text-[13px]"
                >
                  {categoryLabel}
                </Link>
              </div>
              <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-2 text-lg leading-[1.28] font-semibold transition-colors xl:text-[1.1875rem]">
                <Link href={href}>{title}</Link>
              </h3>
              {excerpt && (
                <p className="text-news-muted mt-1.5 line-clamp-2 text-sm leading-relaxed">
                  {excerpt}
                </p>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              {article.date && (
                <time className="text-news-meta text-xs sm:text-[13px]">{article.date}</time>
              )}
              <Link
                href={href}
                aria-label={`Read ${title}`}
                className="text-brand-navy group-hover:text-brand-bronze inline-flex items-center gap-1 text-xs font-semibold transition-colors"
              >
                <span>Read</span>
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/**
 * Mixed-cadence editorial news feed combining large feature cards,
 * horizontal stories, and compact brief pairs to avoid generic card fatigue.
 * Preserves infinite scroll pagination via useInfiniteFeed + fetchMoreArticles.
 */
export default function NewsEditorialFeed({
  initialArticles,
  initialTotal,
  initialPageCount,
  categorySlug,
  categoryName,
  totalLabel,
  hasHeroItems = false,
  heroArticles = NO_ARTICLES,
}: NewsEditorialFeedProps) {
  const fetchFn = useCallback(
    async (page: number) => {
      const res = await fetchMoreArticles(page, PAGE_SIZE_ARTICLE, categorySlug);
      // The API layer reports a failed request as zero pages. Treat it as an
      // error, so it is not mistaken for the end of the news.
      if (res.pageCount === 0) throw new Error(`News page ${page} could not be loaded`);
      return { items: res.articles, pageCount: res.pageCount };
    },
    [categorySlug]
  );

  const { items, loading, hasMore, failed, autoLoad, loadMore, sentinelRef } = useInfiniteFeed(
    initialArticles,
    initialPageCount,
    fetchFn,
    [categorySlug],
    { maxAutoPages: MAX_AUTO_PAGES, getKey: getStoryKey, exclude: heroArticles }
  );

  if (items.length === 0) {
    if (hasHeroItems) return <EndOfNews />;

    return (
      <div className="bg-news-surface border-news-rule rounded-xs border px-6 py-14 text-center">
        <h3 className="font-editorial text-brand-navy text-2xl font-semibold">
          No stories available
        </h3>
        <p className="text-news-muted mx-auto mt-2 max-w-md text-sm leading-relaxed">
          {categoryName
            ? `We couldn't find any published articles in ${categoryName} right now.`
            : "The news feed is temporarily unavailable or no stories have been published yet."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {categorySlug && (
            <Link
              href="/news"
              className="bg-brand-navy hover:bg-brand-bronze inline-flex items-center gap-1.5 rounded-xs px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition-colors"
            >
              View All News
            </Link>
          )}
          <Link
            href={categorySlug ? `/news?category=${categorySlug}` : "/news"}
            className="border-news-rule-strong text-brand-navy hover:border-brand-gold inline-flex items-center gap-1.5 rounded-xs border bg-white px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors"
          >
            <RefreshCw className="size-3.5" />
            Refresh
          </Link>
        </div>
      </div>
    );
  }

  // Group items into varied editorial rhythm blocks:
  // Pattern per 6 items: [Feature (1), Horizontal (2), BriefPair (2), Horizontal (1)]
  const blocks: React.ReactNode[] = [];
  let cursor = 0;
  let blockIdx = 0;

  while (cursor < items.length) {
    const pos = blockIdx % 4;

    if (pos === 0 && items[cursor]) {
      blocks.push(
        <FeatureStoryCard
          key={items[cursor].id}
          article={items[cursor]}
          displayCategory={categoryName}
          activeCategorySlug={categorySlug}
        />
      );
      cursor += 1;
    } else if (pos === 1) {
      const slice = items.slice(cursor, cursor + 2);
      slice.forEach((article) => {
        blocks.push(
          <HorizontalStoryCard
            key={article.id}
            article={article}
            displayCategory={categoryName}
            activeCategorySlug={categorySlug}
          />
        );
      });
      cursor += slice.length;
    } else if (pos === 2) {
      const pair = items.slice(cursor, cursor + 2);
      if (pair.length === 2) {
        blocks.push(
          <EditorialBriefPair
            key={`pair-${pair[0].id}-${pair[1].id}`}
            articles={pair}
            displayCategory={categoryName}
            activeCategorySlug={categorySlug}
          />
        );
      } else if (pair.length === 1) {
        blocks.push(
          <HorizontalStoryCard
            key={pair[0].id}
            article={pair[0]}
            displayCategory={categoryName}
            activeCategorySlug={categorySlug}
          />
        );
      }
      cursor += pair.length;
    } else {
      const article = items[cursor];
      if (article) {
        blocks.push(
          <HorizontalStoryCard
            key={article.id}
            article={article}
            displayCategory={categoryName}
            activeCategorySlug={categorySlug}
          />
        );
      }
      cursor += 1;
    }

    blockIdx += 1;
  }

  return (
    <div>
      {totalLabel !== undefined ? (
        <div className="border-brand-navy mb-6 flex items-baseline justify-between border-b-2 pb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="bg-brand-gold inline-block size-2 rounded-full" aria-hidden="true" />
            <h2 className="text-brand-bronze text-xs font-bold tracking-widest uppercase">
              {totalLabel}
            </h2>
          </div>
          <span className="text-news-meta text-xs tabular-nums">
            {initialTotal.toLocaleString()} {initialTotal === 1 ? "story" : "stories"}
          </span>
        </div>
      ) : null}

      <div>{blocks}</div>

      {/* IntersectionObserver sentinel */}
      <div ref={sentinelRef} className="h-1 py-2" aria-hidden="true" />

      {loading && (
        <div className="flex items-center justify-center gap-2.5 py-10" role="status">
          <Loader2 className="text-brand-gold size-5 animate-spin" />
          <span className="text-news-meta text-sm font-medium">Loading more stories…</span>
        </div>
      )}

      {hasMore && !autoLoad && !loading && (
        <div className="py-10 text-center">
          {failed && (
            <p className="text-news-muted mb-4 text-sm" role="alert">
              More stories could not be loaded.
            </p>
          )}
          <button type="button" onClick={() => void loadMore()} className={feedButton}>
            {failed ? "Try again" : "Load more stories"}
          </button>
        </div>
      )}

      {!hasMore && <EndOfNews />}
    </div>
  );
}
