import { ArrowRight } from "lucide-react";
import Link from "next/link";
import OptimizedImage from "./ui/OptimizedImage";
import NewsletterCard from "./ui/NewsletterCard";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
import SidebarResourcesTabs from "@/components/features/SidebarResourcesTabs";
import type { NewsArticle, CategoryWithArticles } from "@/services/api/news";
import type { Advertisement } from "@/services/api/advertisements";
import type { Magazine } from "@/services/api/magazines";
import type { Project } from "@/services/api/projects";
import type { Report } from "@/services/api/reports";

function SmallArticleRow({
  slug,
  image,
  category,
  title,
  date,
}: {
  slug: string;
  image: string;
  category: string;
  title: string;
  date: string;
}) {
  return (
    <article className="border-editorial-border border-b py-4 first:pt-0 last:border-b-0 last:pb-0">
      <Link href={`/news/${slug}`} className="group flex items-start gap-3.5">
        <div className="min-w-0 flex-1">
          <span className="text-brand-bronze text-xs font-semibold">{category}</span>
          <h3 className="text-editorial-text mt-1 line-clamp-2 text-[15px] leading-[1.38] font-bold group-hover:underline">
            {title}
          </h3>
          {date && <time className="text-editorial-meta mt-1.5 block text-xs">{date}</time>}
        </div>
        <div className="bg-editorial-surface relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[4px]">
          <OptimizedImage
            src={image}
            alt={title}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="96px"
          />
        </div>
      </Link>
    </article>
  );
}

function SidebarCategoryLead({
  slug,
  category,
  title,
  date,
  image,
}: {
  slug: string;
  category: string;
  title: string;
  date: string;
  image?: string;
}) {
  return (
    <article className="border-editorial-border border-b pb-5">
      {image && (
        <Link
          href={`/news/${slug}`}
          className="group bg-editorial-surface relative mb-3 block aspect-[3/2] w-full overflow-hidden rounded-[4px]"
        >
          <OptimizedImage
            src={image}
            alt={title}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 1024px) 100vw, 28vw"
          />
        </Link>
      )}
      <span className="text-brand-bronze text-xs font-semibold">{category}</span>
      <h3 className="text-editorial-text mt-1 text-[17px] leading-[1.32] font-bold">
        <Link href={`/news/${slug}`} className="hover:underline">
          {title}
        </Link>
      </h3>
      {date && <time className="text-editorial-meta mt-1.5 block text-xs">{date}</time>}
    </article>
  );
}

function SidebarCategoryItem({
  slug,
  category,
  title,
  date,
}: {
  slug: string;
  category: string;
  title: string;
  date: string;
}) {
  return (
    <article className="border-editorial-border border-b py-4 last:border-b-0 last:pb-0">
      <span className="text-brand-bronze text-xs font-semibold">{category}</span>
      <h3 className="text-editorial-text mt-1 text-[15px] leading-[1.38] font-bold">
        <Link href={`/news/${slug}`} className="hover:underline">
          {title}
        </Link>
      </h3>
      {date && <time className="text-editorial-meta mt-1.5 block text-xs">{date}</time>}
    </article>
  );
}

function SectionHeading({ title, href }: { title: string; href?: string }) {
  // Last word in the brand gold, matching the Editor's Picks heading.
  const words = title.trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : undefined;
  return (
    <div className="border-editorial-border mb-5 flex items-baseline justify-between border-b pb-2.5">
      <h2 className="text-brand-navy text-[22px] font-bold tracking-tight sm:text-2xl">
        {words.join(" ")}
        {lastWord && <span className="text-brand-bronze"> {lastWord}</span>}
      </h2>
      {href && (
        <Link
          href={href}
          className="text-brand-bronze hover:text-brand-navy inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline"
        >
          <span>View all</span>
          <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

/** Homepage category block. `wide` adapts it to a full-width row on desktop. */
function CategorySection({
  cat,
  idx,
  wide = false,
}: {
  cat: CategoryWithArticles;
  idx: number;
  wide?: boolean;
}) {
  const hero = cat.articles[0];
  const bottomCards = cat.articles.slice(1, 4);
  // Side-by-side split only when there are secondary stories to fill it.
  const split = wide && bottomCards.length > 0;
  if (!hero) return null;

  // Alternate editorial layouts to avoid visual repetition
  if (idx % 2 === 1) {
    // Full-width rows have room for all five stories as cards on desktop.
    const cardItems = cat.articles.slice(0, wide ? 5 : 3);
    const extraItems = cat.articles.slice(3, 5);
    return (
      <div>
        <SectionHeading
          title={cat.category.category}
          href={`/news?category=${cat.category.slug}`}
        />
        <div className={`grid grid-cols-1 gap-6 sm:grid-cols-3 ${wide ? "xl:grid-cols-5" : ""}`}>
          {cardItems.map((article, cardIndex) => (
            <article
              key={article.id}
              className={`group flex-col ${cardIndex >= 3 ? "hidden xl:flex" : "flex"}`}
            >
              <Link
                href={`/news/${article.slug}`}
                className="bg-editorial-surface relative aspect-[3/2] w-full overflow-hidden rounded-[4px]"
              >
                <OptimizedImage
                  src={article.image}
                  alt={article.title}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="(max-width: 640px) 100vw, 24vw"
                />
              </Link>
              <span className="text-brand-bronze mt-3 text-xs font-semibold">
                {cat.category.category}
              </span>
              <h3 className="text-editorial-text mt-1 line-clamp-2 text-[17px] leading-[1.35] font-bold">
                <Link href={`/news/${article.slug}`} className="group-hover:underline">
                  {article.title}
                </Link>
              </h3>
              {article.excerpt && (
                <p className="text-editorial-secondary mt-1.5 line-clamp-2 text-sm leading-relaxed">
                  {article.excerpt}
                </p>
              )}
              {article.date && (
                <time className="text-editorial-meta mt-2 text-xs">{article.date}</time>
              )}
            </article>
          ))}
        </div>
        {extraItems.length > 0 && (
          <div
            className={`border-editorial-border mt-6 grid grid-cols-1 gap-6 border-t pt-5 sm:grid-cols-2 ${wide ? "xl:hidden" : ""}`}
          >
            {extraItems.map((article) => (
              <article key={article.id} className="group">
                <Link href={`/news/${article.slug}`}>
                  <h3 className="text-editorial-text text-[15px] leading-[1.38] font-bold group-hover:underline">
                    {article.title}
                  </h3>
                </Link>
                {article.date && (
                  <time className="text-editorial-meta mt-1 block text-xs">{article.date}</time>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <SectionHeading title={cat.category.category} href={`/news?category=${cat.category.slug}`} />

      <div
        className={
          split
            ? "xl:grid xl:grid-cols-[minmax(0,64fr)_minmax(0,36fr)] xl:items-start xl:gap-8"
            : undefined
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,46fr)_minmax(0,54fr)]">
          <Link
            href={`/news/${hero.slug}`}
            className="group bg-editorial-surface relative aspect-[3/2] w-full overflow-hidden rounded-[4px]"
          >
            <OptimizedImage
              src={hero.image}
              alt={hero.title}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 768px) 100vw, 34vw"
            />
          </Link>

          <div className="flex flex-col">
            <span className="text-brand-bronze text-xs font-semibold">{cat.category.category}</span>
            <h3 className="text-editorial-text mt-1 text-xl leading-[1.28] font-bold sm:text-[22px]">
              <Link href={`/news/${hero.slug}`} className="hover:underline">
                {hero.title}
              </Link>
            </h3>
            <div className="text-editorial-meta mt-2 flex flex-wrap items-center gap-x-2 text-xs">
              {hero.date && <time>{hero.date}</time>}
              {hero.readTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{hero.readTime}</span>
                </>
              )}
            </div>
            {hero.excerpt && (
              <p className="text-editorial-secondary mt-3 line-clamp-3 text-[15px] leading-[1.6] [overflow-wrap:anywhere]">
                {hero.excerpt}
              </p>
            )}
            <Link
              href={`/news/${hero.slug}`}
              className="text-brand-navy hover:text-brand-bronze mt-4 inline-flex w-fit items-center gap-1.5 text-xs font-semibold transition-colors hover:underline"
            >
              <span>Read more</span>
              <span className="sr-only">about {hero.title}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {bottomCards.length > 0 && (
          <div
            className={`border-editorial-border mt-6 grid grid-cols-1 gap-6 border-t pt-6 ${wide ? "lg:grid-cols-3" : "xl:grid-cols-3"} ${
              split
                ? "xl:mt-0 xl:grid-cols-1 xl:content-start xl:gap-5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8"
                : ""
            }`}
          >
            {bottomCards.map((article) => (
              <article key={article.id} className="group flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-brand-bronze text-xs font-semibold">
                    {cat.category.category}
                  </span>
                  <h3 className="text-editorial-text mt-1 line-clamp-2 text-[15px] leading-[1.38] font-bold group-hover:underline">
                    <Link href={`/news/${article.slug}`}>{article.title}</Link>
                  </h3>
                  {article.date && (
                    <time className="text-editorial-meta mt-1.5 block text-xs">{article.date}</time>
                  )}
                </div>
                <Link
                  href={`/news/${article.slug}`}
                  className="bg-editorial-surface relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[4px]"
                >
                  <OptimizedImage
                    src={article.image}
                    alt={article.title}
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    sizes="80px"
                  />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Category blocks shown next to the sidebar; the rest run full width below it. */
const BESIDE_SIDEBAR_COUNT = 3;

interface WorldTopNewsProps {
  categoryData?: CategoryWithArticles[];
  articles?: NewsArticle[];
  ads?: Advertisement[];
  magazines?: Magazine[];
  projects?: Project[];
  reports?: Report[];
}

export default function WorldTopNews({
  categoryData = [],
  ads = [],
  magazines = [],
  projects = [],
  reports = [],
}: WorldTopNewsProps) {
  const mainCategories = categoryData.slice(0, -1);
  const sidebarCategory = categoryData[categoryData.length - 1];
  const regularCategories = mainCategories.slice(0, -1);
  const sponsoredCategory = mainCategories[mainCategories.length - 1];
  const horizontalAds = ads.filter((ad) => !ad.verticalBanner);
  // Only as many blocks as roughly match the sidebar's height sit beside it,
  // so the sidebar does not leave a long empty strip next to later blocks.
  const besideSidebar = regularCategories.slice(0, BESIDE_SIDEBAR_COUNT);
  const fullWidth = regularCategories.slice(BESIDE_SIDEBAR_COUNT);
  const showAd = horizontalAds.length > 0 && regularCategories.length > 0 && !!sponsoredCategory;

  return (
    <section id="world-news" className="w-full bg-white py-12">
      <div className="homepage-container">
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,68fr)_minmax(0,32fr)]">
          {/* Main Left 68% Editorial Categories (beside the sidebar) */}
          <div className="space-y-12 lg:col-start-1 lg:row-start-1">
            {besideSidebar.map((cat, idx) => (
              <CategorySection key={cat.category.id} cat={cat} idx={idx} />
            ))}

            {categoryData.length === 0 && (
              <p className="text-editorial-secondary text-sm">No categories found.</p>
            )}
          </div>

          {/* Remaining categories, ad and spotlight: full width below the sidebar row */}
          {(fullWidth.length > 0 || showAd || sponsoredCategory) && (
            <div className="space-y-12 lg:col-span-2 lg:row-start-2">
              {fullWidth.map((cat, idx) => (
                <CategorySection
                  key={cat.category.id}
                  cat={cat}
                  idx={BESIDE_SIDEBAR_COUNT + idx}
                  wide
                />
              ))}

              {showAd && (
                <div className="border-editorial-border border-y py-5">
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

              {/* Spotlight / Last Main Category */}
              {sponsoredCategory &&
                (() => {
                  const hero = sponsoredCategory.articles[0];
                  const sideItems = sponsoredCategory.articles.slice(1, 5);
                  if (!hero) return null;
                  return (
                    <div>
                      <SectionHeading
                        title={sponsoredCategory.category.category}
                        href={`/news?category=${sponsoredCategory.category.slug}`}
                      />
                      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] xl:grid-cols-2">
                        <article className="group xl:grid xl:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] xl:items-start xl:gap-6">
                          <Link
                            href={`/news/${hero.slug}`}
                            className="bg-editorial-surface relative block aspect-[3/2] w-full overflow-hidden rounded-[4px]"
                          >
                            <OptimizedImage
                              src={hero.image}
                              alt={hero.title}
                              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                              sizes="(max-width: 768px) 100vw, 45vw"
                            />
                          </Link>
                          <div className="mt-4 xl:mt-0">
                            <span className="text-brand-bronze text-xs font-semibold">
                              {sponsoredCategory.category.category}
                            </span>
                            <h3 className="text-editorial-text mt-1 text-xl leading-[1.28] font-bold sm:text-[22px]">
                              <Link href={`/news/${hero.slug}`} className="group-hover:underline">
                                {hero.title}
                              </Link>
                            </h3>
                            {hero.excerpt && (
                              <p className="text-editorial-secondary mt-2 line-clamp-3 text-sm leading-relaxed">
                                {hero.excerpt}
                              </p>
                            )}
                            <div className="text-editorial-meta mt-2 flex flex-wrap items-center gap-x-2 text-xs">
                              {hero.date && <time>{hero.date}</time>}
                              {hero.author && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>By {hero.author}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </article>

                        <div className="flex flex-col xl:grid xl:grid-cols-2 xl:content-start xl:gap-x-8">
                          {sideItems.map((article) => (
                            <SmallArticleRow
                              key={article.id}
                              slug={article.slug}
                              image={article.image}
                              category={article.category}
                              title={article.title}
                              date={article.date}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
            </div>
          )}

          {/* Right 32% Sidebar: Newsletter, Sidebar Category, Magazines, Projects, Reports */}
          <aside className="border-editorial-border lg:border-editorial-border space-y-10 border-t pt-8 lg:col-start-2 lg:row-start-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <NewsletterCard />

            {sidebarCategory && (
              <div>
                <SectionHeading
                  title={sidebarCategory.category.category}
                  href={`/news?category=${sidebarCategory.category.slug}`}
                />
                <div className="space-y-0">
                  {sidebarCategory.articles
                    .slice(0, 3)
                    .map((article, index) =>
                      index === 0 ? (
                        <SidebarCategoryLead
                          key={article.id}
                          slug={article.slug}
                          image={article.image}
                          category={sidebarCategory.category.category}
                          title={article.title}
                          date={article.date}
                        />
                      ) : (
                        <SidebarCategoryItem
                          key={article.id}
                          slug={article.slug}
                          category={sidebarCategory.category.category}
                          title={article.title}
                          date={article.date}
                        />
                      )
                    )}
                </div>
              </div>
            )}

            <SidebarResourcesTabs magazines={magazines} projects={projects} reports={reports} />
          </aside>
        </div>
      </div>
    </section>
  );
}
