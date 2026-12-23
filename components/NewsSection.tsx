import Link from "next/link";
import OptimizedImage from "./ui/OptimizedImage";
import FeaturedCarousel from "@/components/features/FeaturedCarousel";
import CategorySection from "@/components/features/CategorySection";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
import type { NewsArticle, CategoryWithArticles } from "@/services/api/news";
import type { Advertisement } from "@/services/api/advertisements";

interface NewsSectionProps {
  articles?: NewsArticle[];
  categoryData?: CategoryWithArticles[];
  ads?: Advertisement[];
}

function LatestNewsItem({ article }: { article: NewsArticle }) {
  return (
    <article className="border-editorial-border border-b py-4 first:pt-2 last:border-b-0">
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
}

function CentreSupportingStory({ article }: { article: NewsArticle }) {
  return (
    <article className="border-editorial-border border-t pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <Link
            href={`/news?category=${article.categorySlug}`}
            className="text-brand-bronze text-xs font-semibold hover:underline"
          >
            {article.category}
          </Link>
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

  // Partition articles cleanly without artificial duplication
  const featuredSlides = articles.slice(0, 3);
  const supportingStories = articles.slice(3, 5);
  const latestNews = articles.slice(5, 11);
  const rightStories = articles.slice(11, 16);

  const rightFeatured = rightStories.slice(0, 2);
  const rightCompact = rightStories.slice(2);

  // Pool of category articles for authentic related story bullet links in the hero
  const relatedPool = categoryData.flatMap((cat) => cat.articles);

  const horizontalAds = ads.filter((ad) => !ad.verticalBanner);
  const verticalAds = ads.filter((ad) => ad.verticalBanner);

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
              className="border-editorial-border border-t pt-6 md:col-span-2 md:row-start-2 xl:col-span-1 xl:col-start-1 xl:row-start-1 xl:border-t-0 xl:pt-0"
            >
              <div className="border-editorial-border flex items-baseline justify-between border-b pb-2.5">
                <h2 className="text-brand-navy text-[21px] font-bold tracking-tight">
                  Latest <span className="text-brand-bronze">News</span>
                </h2>
                <Link
                  href="/news"
                  className="text-editorial-secondary hover:text-brand-navy text-xs font-semibold hover:underline"
                >
                  All news
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 xl:grid-cols-1">
                {latestNews.map((article) => (
                  <LatestNewsItem key={article.documentId} article={article} />
                ))}
              </div>
            </aside>
          )}

          {/* 3. Right Column — Secondary News & Trending Stories (32fr desktop, right col tablet, third mobile) */}
          <aside
            aria-label="Trending and Market Stories"
            className="border-editorial-border border-t pt-6 md:col-start-2 md:row-start-1 md:border-t-0 md:pt-0 xl:col-start-3 xl:row-start-1"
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

            {verticalAds.length > 0 && (
              <div className="border-editorial-border mt-6 border-t pt-5">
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
            <div className="mx-auto max-w-5xl">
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

        {/* Primary Category Sections */}
        {categoryData.length > 0 && (
          <div className="divide-editorial-border mt-4 divide-y">
            {categoryData.map((cat, index) => (
              <CategorySection
                key={cat.category.id}
                categoryName={cat.category.category}
                categorySlug={cat.category.slug}
                articles={cat.articles}
                variant={index % 2 === 1 ? "grid" : "split"}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
