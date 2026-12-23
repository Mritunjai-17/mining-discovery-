import { ArrowRight, BookOpen, FileText, Layers } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import OptimizedImage from "./ui/OptimizedImage";
import NewsletterCard from "./ui/NewsletterCard";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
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
  return (
    <div className="border-editorial-border mb-5 flex items-baseline justify-between border-b pb-2.5">
      <h2 className="text-brand-navy text-[22px] font-bold tracking-tight sm:text-2xl">{title}</h2>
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

  return (
    <section id="world-news" className="w-full bg-white py-12">
      <div className="homepage-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,68fr)_minmax(0,32fr)]">
          {/* Main Left 68% Editorial Categories */}
          <div className="space-y-12">
            {regularCategories.map((cat, idx) => {
              const hero = cat.articles[0];
              const bottomCards = cat.articles.slice(1, 4);
              if (!hero) return null;

              // Alternate editorial layouts to avoid visual repetition
              if (idx % 2 === 1) {
                const threeColItems = cat.articles.slice(0, 3);
                const extraItems = cat.articles.slice(3, 5);
                return (
                  <div key={cat.category.id}>
                    <SectionHeading
                      title={cat.category.category}
                      href={`/news?category=${cat.category.slug}`}
                    />
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                      {threeColItems.map((article) => (
                        <article key={article.id} className="group flex flex-col">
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
                      <div className="border-editorial-border mt-6 grid grid-cols-1 gap-6 border-t pt-5 sm:grid-cols-2">
                        {extraItems.map((article) => (
                          <article key={article.id} className="group">
                            <Link href={`/news/${article.slug}`}>
                              <h3 className="text-editorial-text text-[15px] leading-[1.38] font-bold group-hover:underline">
                                {article.title}
                              </h3>
                            </Link>
                            {article.date && (
                              <time className="text-editorial-meta mt-1 block text-xs">
                                {article.date}
                              </time>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div key={cat.category.id}>
                  <SectionHeading
                    title={cat.category.category}
                    href={`/news?category=${cat.category.slug}`}
                  />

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
                      <span className="text-brand-bronze text-xs font-semibold">
                        {cat.category.category}
                      </span>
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
                        <p className="text-editorial-secondary mt-3 line-clamp-3 text-[15px] leading-[1.6]">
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
                    <div className="border-editorial-border mt-6 grid grid-cols-1 gap-6 border-t pt-6 sm:grid-cols-3">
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
                              <time className="text-editorial-meta mt-1.5 block text-xs">
                                {article.date}
                              </time>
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
              );
            })}

            {categoryData.length === 0 && (
              <p className="text-editorial-secondary text-sm">No categories found.</p>
            )}

            {horizontalAds.length > 0 && regularCategories.length > 0 && sponsoredCategory && (
              <div className="border-editorial-border border-y py-5">
                <p className="text-editorial-meta mb-2 text-[11px] font-medium tracking-wider uppercase">
                  Advertisement
                </p>
                <AnimatedAdBanner
                  ads={horizontalAds}
                  imageClassName="object-contain"
                  sizes="(max-width: 1024px) 100vw, 56rem"
                  fitToImage
                  fallbackAspectRatio="16 / 3"
                />
              </div>
            )}

            {/* Spotlight / Last Main Category */}
            {sponsoredCategory &&
              (() => {
                const hero = sponsoredCategory.articles[0];
                const sideItems = sponsoredCategory.articles.slice(1, 5);
                if (!hero) return null;
                return (
                  <div key={sponsoredCategory.category.id}>
                    <SectionHeading
                      title={sponsoredCategory.category.category}
                      href={`/news?category=${sponsoredCategory.category.slug}`}
                    />
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
                      <article className="group">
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
                        <div className="mt-4">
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

                      <div className="flex flex-col">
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

          {/* Right 32% Sidebar: Newsletter, Sidebar Category, Magazines, Projects, Reports */}
          <aside className="border-editorial-border lg:border-editorial-border space-y-10 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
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

            {magazines.length > 0 && (
              <div>
                <SectionHeading title="Latest Magazine" href="/magazine" />
                <div className="divide-editorial-border divide-y">
                  {magazines.map((mag) => (
                    <Link
                      key={mag.documentId}
                      href={`/magazine/${mag.documentId}`}
                      className="group flex items-start gap-3.5 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="border-editorial-border bg-editorial-surface relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-[2px] border">
                        {mag.coverImage ? (
                          <Image
                            src={mag.coverImage}
                            alt={mag.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            sizes="56px"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <BookOpen className="text-editorial-meta size-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-brand-bronze text-xs font-semibold">Magazine</span>
                        <h3 className="text-editorial-text mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold group-hover:underline">
                          {mag.title}
                        </h3>
                        {mag.publishDate && (
                          <time className="text-editorial-meta mt-1 block text-xs">
                            {mag.publishDate}
                          </time>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {projects.length > 0 && (
              <div>
                <SectionHeading title="Projects" />
                <div className="divide-editorial-border divide-y">
                  {projects.map((p) => (
                    <div
                      key={p.documentId}
                      className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="bg-editorial-surface relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[4px]">
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt={p.title}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Layers className="text-editorial-meta size-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-brand-bronze text-xs font-semibold">Project</span>
                        <h3 className="text-editorial-text mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold">
                          {p.title}
                        </h3>
                        {p.description && (
                          <p className="text-editorial-secondary mt-1 line-clamp-2 text-xs leading-relaxed">
                            {p.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reports.length > 0 && (
              <div>
                <SectionHeading title="Reports" />
                <div className="divide-editorial-border divide-y">
                  {reports.map((r) => (
                    <div
                      key={r.documentId}
                      className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="bg-editorial-surface relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[4px]">
                        {r.image ? (
                          <Image
                            src={r.image}
                            alt={r.title}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <FileText className="text-editorial-meta size-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-brand-bronze text-xs font-semibold">Report</span>
                        <h3 className="text-editorial-text mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold">
                          {r.title}
                        </h3>
                        {r.date && (
                          <time className="text-editorial-meta mt-1 block text-xs">{r.date}</time>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
