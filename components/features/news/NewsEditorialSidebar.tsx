import Link from "next/link";
import { ArrowRight } from "lucide-react";
import NewsNewsletterBox from "@/components/features/news/NewsNewsletterBox";
import ArticleImage from "@/components/features/news/ArticleImage";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
import { unescapeHTML } from "@/lib/toc";
import type { NewsArticle, NewsCategory } from "@/services/api/news";
import type { Advertisement } from "@/services/api/advertisements";
import type { Project } from "@/services/api/projects";

interface NewsEditorialSidebarProps {
  trendingArticles: NewsArticle[];
  latestArticles: NewsArticle[];
  corporateArticles: NewsArticle[];
  categories?: NewsCategory[];
  activeCategorySlug?: string;
  projects?: Project[];
  verticalAds?: Advertisement[];
}

function SidebarSectionHeader({ title, viewAllHref }: { title: string; viewAllHref?: string }) {
  return (
    <div className="border-brand-navy mb-4 flex items-baseline justify-between border-b-2 pb-2">
      <h2 className="font-editorial text-brand-navy text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="text-brand-bronze hover:text-brand-navy inline-flex items-center gap-1 text-xs font-semibold transition-colors"
        >
          <span>More</span>
          <ArrowRight className="size-3" />
        </Link>
      )}
    </div>
  );
}

/**
 * Refined editorial sidebar for /news containing Daily Newsletter,
 * numbered Trending stories (backed by popular-this-week category),
 * Latest wire headlines, Corporate News previews, Projects, and ad slot.
 */
export default function NewsEditorialSidebar({
  trendingArticles,
  latestArticles,
  corporateArticles,
  categories = [],
  activeCategorySlug,
  projects = [],
  verticalAds = [],
}: NewsEditorialSidebarProps) {
  return (
    <aside className="animate-editorial-rise-delay lg:border-news-rule min-w-0 space-y-8 lg:self-start lg:border-l lg:pl-8 xl:pl-10">
      <div className="space-y-10">
        {/* 1. Daily Newsletter */}
        <NewsNewsletterBox />

        {/* 2. Trending / Popular This Week */}
        {trendingArticles.length > 0 && (
          <section aria-label="Trending stories">
            <SidebarSectionHeader
              title="Trending Now"
              viewAllHref="/news?category=popular-this-week"
            />
            <ol className="divide-news-rule divide-y">
              {trendingArticles.slice(0, 5).map((article, index) => (
                <li
                  key={article.id}
                  className="group flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="font-editorial text-brand-bronze w-7 shrink-0 text-2xl leading-none font-semibold tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/news?category=${article.categorySlug}`}
                      className="text-brand-bronze text-xs font-semibold tracking-wider uppercase sm:text-[13px]"
                    >
                      {article.category}
                    </Link>
                    <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-0.5 text-base leading-snug font-semibold transition-colors xl:text-[1.0625rem]">
                      <Link href={`/news/${article.slug}`}>{unescapeHTML(article.title)}</Link>
                    </h3>
                    {article.date && (
                      <time className="text-news-meta mt-1 block text-xs sm:text-[13px]">
                        {article.date}
                      </time>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Sections — the CMS news categories */}
        {categories.length > 0 && (
          <nav aria-label="News sections">
            <SidebarSectionHeader title="Sections" />
            <ul className="grid grid-cols-2 gap-x-5">
              {categories.map((cat) => {
                const isActive = cat.slug === activeCategorySlug;
                return (
                  <li key={cat.id} className="border-news-rule border-b">
                    <Link
                      href={`/news?category=${cat.slug}`}
                      aria-current={isActive ? "page" : undefined}
                      className={`hover:text-brand-bronze block py-2.5 text-sm leading-snug font-medium transition-colors ${
                        isActive ? "text-brand-bronze" : "text-brand-navy"
                      }`}
                    >
                      {cat.category}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {/* 3. Corporate News */}
        {corporateArticles.length > 0 && (
          <section aria-label="Corporate news">
            <SidebarSectionHeader
              title="Corporate News"
              viewAllHref="/news?category=corporate-news"
            />
            <div className="divide-news-rule divide-y">
              {corporateArticles.slice(0, 4).map((article) => {
                const title = unescapeHTML(article.title);
                return (
                  <article
                    key={article.id}
                    className="group flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze text-base leading-snug font-semibold transition-colors">
                        <Link href={`/news/${article.slug}`}>{title}</Link>
                      </h3>
                      {article.date && (
                        <time className="text-news-meta mt-1 block text-xs sm:text-[13px]">
                          {article.date}
                        </time>
                      )}
                    </div>
                    <Link
                      href={`/news/${article.slug}`}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="bg-news-surface relative block aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xs xl:w-24"
                    >
                      <ArticleImage
                        src={article.image}
                        alt={title}
                        fallbackVariant="compact"
                        sizes="80px"
                        className="transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Latest Wire */}
        {latestArticles.length > 0 && (
          <section aria-label="Latest news wire">
            <SidebarSectionHeader title="Latest Dispatch" />
            <div className="divide-news-rule divide-y">
              {latestArticles.slice(0, 5).map((article) => (
                <article key={article.id} className="group py-3 first:pt-1 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="text-brand-bronze text-xs font-semibold tracking-wide uppercase sm:text-[13px]">
                      {article.category}
                    </span>
                    {article.date && (
                      <>
                        <span className="text-news-rule-strong" aria-hidden="true">
                          ·
                        </span>
                        <time className="text-news-meta text-xs sm:text-[13px]">
                          {article.date}
                        </time>
                      </>
                    )}
                  </div>
                  <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-1 text-base leading-snug font-semibold transition-colors">
                    <Link href={`/news/${article.slug}`}>{unescapeHTML(article.title)}</Link>
                  </h3>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 5. Projects */}
        {projects.length > 0 && (
          <section aria-label="Featured projects">
            <SidebarSectionHeader title="Featured Projects" />
            <div className="divide-news-rule divide-y">
              {projects.slice(0, 4).map((project) => (
                <div
                  key={project.id}
                  className="group flex items-start gap-3 py-3.5 first:pt-1 last:pb-0"
                >
                  <div className="bg-news-surface relative size-14 shrink-0 overflow-hidden rounded-xs">
                    <ArticleImage
                      src={project.image}
                      alt={project.title}
                      fallbackVariant="compact"
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-editorial text-brand-navy text-base leading-snug font-semibold">
                      {project.title}
                    </h3>
                    {project.description && (
                      <p className="text-news-muted mt-0.5 line-clamp-2 text-xs leading-relaxed">
                        {project.description.replace(/<[^>]*>/g, "")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. Vertical advertisement banner (existing functionality) */}
        {verticalAds.length > 0 && (
          <div className="border-news-rule border-t pt-6">
            <p className="text-news-meta mb-3 text-center text-xs tracking-widest uppercase">
              Advertisement
            </p>
            <div className="relative w-full">
              <AnimatedAdBanner
                ads={verticalAds}
                imageClassName="object-contain"
                sizes="(max-width: 1024px) 100vw, 22rem"
                fitToImage
                fallbackAspectRatio="9 / 16"
              />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
