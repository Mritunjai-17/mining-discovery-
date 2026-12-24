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

  const rightFeatured = rightStories.slice(0, 2);
  const rightCompact = rightStories.slice(2);

  // Pool of category articles for authentic related story bullet links in the hero
  const relatedPool = categoryData.flatMap((cat) => cat.articles);

  return (
    <section id="top-stories" className="w-full bg-white py-6 sm:py-8">
      <div className="homepage-container">
        {/* Three-Column Editorial Grid (DOM order matches mobile reading priority) */}
        <div className="editorial-grid">
          {/* 1. Centre Column — Featured & Top Stories (48fr desktop, left col tablet, first mobile) */}
          <div className="md:col-start-1 md:row-start-1 xl:col-start-2 xl:row-start-1">
            <FeaturedCarousel slides={featuredSlides} relatedPool={relatedPool} />

            {supportingStories.length > 0 && (
              <div className="space-y-6">
                {supportingStories.map((story) => (
                  <CentreSupportingStory key={story.documentId} article={story} />
                ))}
              </div>
            )}
          </div>

          {/* 2. Left Column — Latest News (20fr desktop, full-width 2-col tablet, second mobile) */}
          {latestNews.length > 0 && (
            <aside
              aria-label="Latest News"
              className="border-editorial-border border-t pt-6 md:col-span-2 md:row-start-2 xl:relative xl:col-span-1 xl:col-start-1 xl:row-start-1 xl:min-h-[32rem] xl:self-stretch xl:border-t-0 xl:pt-0"
            >
              <LatestNewsFeed articles={latestNews} initialCount={6} fillColumn />
            </aside>
          )}

          {/* 3. Right Column — Secondary News & Trending Stories (32fr desktop, right col tablet, third mobile) */}
          <aside
            aria-label="Trending and Market Stories"
            className="border-editorial-border border-t pt-6 md:col-start-2 md:row-start-1 md:self-stretch md:border-t-0 md:pt-0 xl:col-start-3 xl:row-start-1"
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
              <div className="border-editorial-border mt-6 border-t pt-5 md:sticky md:top-[88px]">
                <p className="text-editorial-meta mb-2 text-[11px] font-medium tracking-wider uppercase">
                  Advertisement
                </p>
                <AnimatedAdBanner
                  ads={verticalAds}
                  imageClassName="object-contain"
                  sizes="(max-width: 1024px) 100vw, 24rem"
                  fitToImage
                  fallbackAspectRatio="9 / 16"
                />
              </div>
            )}
          </aside>
        </div>

        {/* Horizontal Ad Strip */}
        {horizontalAds.length > 0 && (
          <div className="border-editorial-border mt-10 border-y py-6">
            <p className="text-editorial-meta mb-2 text-[11px] font-medium tracking-wider uppercase">
              Advertisement
            </p>
            <div className="mx-auto max-w-5xl max-sm:-mx-[clamp(16px,3vw,40px)]">
              <AnimatedAdBanner
                ads={horizontalAds}
                imageClassName="object-contain"
                sizes="(max-width: 1280px) 100vw, 64rem"
                fitToImage
                fallbackAspectRatio="16 / 3"
              />
            </div>
          </div>
        )}

        {/* Primary Category Sections with Interactive Sector Tabs */}
        <CategoryExplorer categories={categoryData} />
      </div>
    </section>
  );
}
