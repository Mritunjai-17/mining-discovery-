import type { ReactNode } from "react";
import Link from "next/link";
import OptimizedImage from "./ui/OptimizedImage";
import FeaturedCarousel from "@/components/features/FeaturedCarousel";
import CategoryExplorer from "@/components/features/CategoryExplorer";
import LatestNewsFeed from "@/components/features/LatestNewsFeed";
import StoryActions from "@/components/features/StoryActions";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
import type { NewsArticle, CategoryWithArticles } from "@/services/api/news";
import type { Advertisement } from "@/services/api/advertisements";

interface NewsSectionProps {
  articles?: NewsArticle[];
  categoryData?: CategoryWithArticles[];
  ads?: Advertisement[];
  /** Metal prices, shown at the top of the right sidebar. */
  marketPanel?: ReactNode;
}

function CentreSupportingStory({ article }: { article: NewsArticle }) {
  return (
    <article className="border-editorial-border border-t pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/news?category=${article.categorySlug}`}
              className="text-brand-bronze text-xs font-semibold hover:underline"
            >
              {article.category}
            </Link>
            <StoryActions
              compact
              story={{
                slug: article.slug,
                title: article.title,
                category: article.category,
                date: article.date,
              }}
            />
          </div>
          <h3 className="text-editorial-text mt-1 text-xl leading-[1.28] font-bold sm:text-[22px]">
            <Link href={`/news/${article.slug}`} className="hover:underline">
              {article.title}
            </Link>
          </h3>
          {article.excerpt && (
            <p className="text-editorial-secondary mt-2 line-clamp-3 text-[15px] leading-[1.55]">
              {article.excerpt}
            </p>
          )}
          <div className="text-editorial-meta mt-2 flex flex-wrap items-center gap-x-2 text-xs">
            {article.date && <time>{article.date}</time>}
            {article.author && (
              <>
                <span aria-hidden="true">·</span>
                <span>By {article.author}</span>
              </>
            )}
          </div>
        </div>

        <Link
          href={`/news/${article.slug}`}
          className="group bg-editorial-surface relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-[4px] sm:w-44"
        >
          <OptimizedImage
            src={article.image}
            alt={article.title}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, 176px"
          />
        </Link>
      </div>
    </article>
  );
}

function RightFeaturedStory({ article }: { article: NewsArticle }) {
  return (
    <article className="border-editorial-border border-b pb-6">
      <Link
        href={`/news?category=${article.categorySlug}`}
        className="text-brand-bronze text-xs font-semibold hover:underline"
      >
        {article.category}
      </Link>
      <h3 className="text-editorial-text mt-1 text-[19px] leading-[1.3] font-bold">
        <Link href={`/news/${article.slug}`} className="hover:underline">
          {article.title}
        </Link>
      </h3>
      {article.date && (
        <time className="text-editorial-meta mt-1.5 block text-xs">{article.date}</time>
      )}
      <Link
        href={`/news/${article.slug}`}
        className="group bg-editorial-surface relative mt-3 block aspect-[3/2] w-full overflow-hidden rounded-[6px]"
      >
        <OptimizedImage
          src={article.image}
          alt={article.title}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 38vw, 32vw"
        />
      </Link>
    </article>
  );
}

function RightCompactStory({ article }: { article: NewsArticle }) {
  return (
    <article className="border-editorial-border border-b py-4 last:border-b-0">
      <Link href={`/news/${article.slug}`} className="group flex items-start gap-3.5">
        <div className="min-w-0 flex-1">
          <span className="text-brand-bronze text-xs font-semibold">{article.category}</span>
          <h3 className="text-editorial-text mt-1 text-[15px] leading-[1.35] font-bold group-hover:underline sm:text-[16px]">
            {article.title}
          </h3>
          {article.date && (
            <time className="text-editorial-meta mt-1.5 block text-xs">{article.date}</time>
          )}
        </div>
        <div className="bg-editorial-surface relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[4px] sm:w-28">
          <OptimizedImage
            src={article.image}
            alt={article.title}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="112px"
          />
        </div>
      </Link>
    </article>
  );
}

export default function NewsSection({
  articles = [],
  categoryData = [],
  ads = [],
  marketPanel,
}: NewsSectionProps) {
  if (!articles || articles.length === 0) {
    return null;
  }

  const horizontalAds = ads.filter((ad) => !ad.verticalBanner);
  const verticalAds = ads.filter((ad) => ad.verticalBanner);

  // The right column carries a tall vertical ad when one is booked. Give the
  // centre column more supporting stories in that case so the two columns end
  // at a similar height instead of leaving empty space beside the ad.
  const supportingCount = verticalAds.length > 0 ? 4 : 2;
  const latestStart = 3 + supportingCount;
  const rightStart = latestStart + 6;
  const rightEnd = rightStart + 5;

  // Partition articles cleanly without artificial duplication
  const featuredSlides = articles.slice(0, 3);
  const supportingStories = articles.slice(3, latestStart);
  const baseLatest = articles.slice(latestStart, rightStart);
  const rightStories = articles.slice(rightStart, rightEnd);

  // Additional unique latest items for "Show more latest" expansion
  const usedIds = new Set(articles.slice(0, rightEnd).map((a) => a.documentId));
  const extraLatest = articles.slice(rightEnd).filter((a) => !usedIds.has(a.documentId));
  const latestNews = [...baseLatest, ...extraLatest];

  // The metal prices panel makes the right column taller, so the
  // centre column gets one more story from 1024px and a second from 1440px to
  // end level with it. They
  // come from the end of the list so no other story changes place.
  const levellingStories = marketPanel ? articles.slice(rightEnd).slice(-2) : [];

  const rightFeatured = rightStories.slice(0, 2);
  const rightCompact = rightStories.slice(2);

  // Pool of category articles for authentic related story bullet links in the hero
  const relatedPool = categoryData.flatMap((cat) => cat.articles);

  return (
    <section id="top-stories" className="w-full bg-white py-6 sm:py-8">
      <div className="homepage-container">
        {/* Three-column editorial grid. On phones the centre column is flattened and
            `order` places the metal prices panel straight after the lead story. */}
        <div className="editorial-grid md:grid-rows-[auto_1fr]">
          {/* 1. Centre Column — Featured & Top Stories (48fr desktop, left col tablet, first mobile) */}
          <div className="contents md:col-start-1 md:row-span-2 md:row-start-1 md:block xl:col-start-2">
            <div className="order-1 min-w-0">
              <FeaturedCarousel slides={featuredSlides} relatedPool={relatedPool} />
            </div>

            {supportingStories.length > 0 && (
              <div className="order-3 min-w-0 space-y-6">
                {supportingStories.map((story) => (
                  <CentreSupportingStory key={story.documentId} article={story} />
                ))}
                {levellingStories.map((story, index) => (
                  <div
                    key={story.documentId}
                    className={index === 0 ? "hidden lg:block" : "hidden min-[1440px]:block"}
                  >
                    <CentreSupportingStory article={story} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {marketPanel && (
            <div className="order-2 min-w-0 md:col-start-2 md:row-start-1 xl:col-start-3">
              {marketPanel}
            </div>
          )}

          {/* 2. Left Column — Latest News (20fr desktop, full-width 2-col tablet, second mobile) */}
          {latestNews.length > 0 && (
            <aside
              aria-label="Latest News"
              className="border-editorial-border order-4 border-t pt-6 md:col-span-2 md:row-start-3 xl:relative xl:col-span-1 xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:min-h-[32rem] xl:self-stretch xl:border-t-0 xl:pt-0"
            >
              <LatestNewsFeed articles={latestNews} initialCount={6} fillColumn />
            </aside>
          )}

          {/* 3. Right Column — Secondary News & Trending Stories (32fr desktop, right col tablet, third mobile) */}
          <aside
            aria-label="Trending and Market Stories"
            className="border-editorial-border order-5 border-t pt-6 md:col-start-2 md:row-start-2 md:self-stretch md:border-t-0 md:pt-0 xl:col-start-3"
          >
            {rightFeatured.length > 0 && (
              <div className="space-y-6">
                {rightFeatured.map((article) => (
                  <RightFeaturedStory key={article.documentId} article={article} />
                ))}
              </div>
            )}

            {rightCompact.length > 0 && (
              <div className={rightFeatured.length > 0 ? "mt-2" : ""}>
                {rightCompact.map((article) => (
                  <RightCompactStory key={article.documentId} article={article} />
                ))}
              </div>
            )}

            {/* Sticky so any height left in this column is spent keeping the ad in view */}
            {verticalAds.length > 0 && (
              <div className="mt-6 md:sticky md:top-[88px]">
                <AnimatedAdBanner
                  ads={verticalAds}
                  maxWidth={480}
                  sizes="(max-width: 768px) 95vw, 480px"
                />
              </div>
            )}
          </aside>
        </div>

        {/* Horizontal Ad Strip */}
        {horizontalAds.length > 0 && (
          <div className="mt-8">
            <AnimatedAdBanner ads={horizontalAds} sizes="(max-width: 1600px) 95vw, 1520px" />
          </div>
        )}

        {/* Primary Category Sections with Interactive Sector Tabs */}
        <CategoryExplorer categories={categoryData} />
      </div>
    </section>
  );
}
