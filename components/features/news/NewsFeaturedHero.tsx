import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ArticleImage from "@/components/features/news/ArticleImage";
import { unescapeHTML } from "@/lib/toc";
import type { NewsArticle } from "@/services/api/news";

interface NewsFeaturedHeroProps {
  articles: NewsArticle[];
  activeCategorySlug?: string;
}

function articleHref(slug: string, activeCategorySlug?: string): string {
  return activeCategorySlug ? `/news/${slug}?category=${activeCategorySlug}` : `/news/${slug}`;
}

function cleanText(raw: string | null | undefined): string {
  if (!raw) return "";
  return unescapeHTML(raw)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Full-width asymmetric broadsheet featured section aligned to the page grid.
 * Desktop (lg+): 7-column lead story beside 5-column stack of up to 3 secondary stories.
 * Tablet (md): full-width lead story above a balanced 3-column secondary row.
 * Mobile: clean single-column reading stack.
 */
export default function NewsFeaturedHero({ articles, activeCategorySlug }: NewsFeaturedHeroProps) {
  if (articles.length === 0) return null;

  const [lead, ...rest] = articles;
  const secondary = rest.slice(0, 3);
  const leadTitle = cleanText(lead.title);
  const leadExcerpt = cleanText(lead.excerpt);

  return (
    <section
      aria-label="Top stories"
      className="border-news-rule animate-editorial-rise border-b pb-10"
    >
      <div className="border-brand-navy mb-6 flex items-baseline justify-between border-b-2 pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="bg-brand-gold inline-block size-2 rounded-full" aria-hidden="true" />
          <h2 className="text-brand-bronze text-xs font-bold tracking-widest uppercase">
            Top Stories
          </h2>
        </div>
      </div>

      <div
        className={
          secondary.length > 0
            ? "grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
            : "grid grid-cols-1"
        }
      >
        {/* Dominant lead story */}
        <article
          className={
            secondary.length > 0
              ? "group lg:border-news-rule flex flex-col lg:col-span-7 lg:border-r lg:pr-10"
              : "group grid grid-cols-1 items-center gap-8 md:grid-cols-12"
          }
        >
          <Link
            href={articleHref(lead.slug, activeCategorySlug)}
            className={
              secondary.length > 0
                ? "bg-news-surface relative block aspect-[16/10] w-full overflow-hidden rounded-xs"
                : "bg-news-surface relative block aspect-[16/10] w-full overflow-hidden rounded-xs md:col-span-7"
            }
          >
            <ArticleImage
              src={lead.image}
              alt={leadTitle}
              sizes={
                secondary.length > 0
                  ? "(max-width: 1024px) 100vw, 56vw"
                  : "(max-width: 768px) 100vw, 58vw"
              }
              loading="eager"
              fetchPriority="high"
              className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          </Link>

          <div
            className={
              secondary.length > 0 ? "mt-5 flex flex-1 flex-col" : "flex flex-col md:col-span-5"
            }
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <Link
                href={`/news?category=${lead.categorySlug}`}
                className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-wider uppercase transition-colors sm:text-[13px]"
              >
                {lead.category}
              </Link>
              {lead.date && (
                <>
                  <span className="text-news-rule-strong" aria-hidden="true">
                    /
                  </span>
                  <time className="text-news-meta text-xs sm:text-[13px]">{lead.date}</time>
                </>
              )}
            </div>

            <h3 className="font-editorial text-brand-bronze group-hover:text-brand-navy mt-2.5 text-2xl leading-[1.18] font-semibold tracking-tight text-balance transition-colors sm:text-[1.625rem] lg:text-[1.875rem] xl:text-[2.125rem]">
              <Link href={articleHref(lead.slug, activeCategorySlug)}>{leadTitle}</Link>
            </h3>

            {leadExcerpt && (
              <p className="text-news-muted mt-3 line-clamp-3 max-w-3xl text-sm leading-relaxed sm:text-base xl:text-[17px]">
                {leadExcerpt}
              </p>
            )}

            <div className="mt-auto pt-5">
              <div className="border-news-rule flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <div className="text-news-meta flex flex-wrap items-center gap-x-2 text-xs">
                  {lead.author && (
                    <span className="text-brand-navy font-medium">By {lead.author}</span>
                  )}
                </div>

                <Link
                  href={articleHref(lead.slug, activeCategorySlug)}
                  className="border-brand-navy text-brand-navy hover:bg-brand-navy inline-flex items-center gap-2 rounded-xs border px-4 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors hover:text-white"
                >
                  <span>Read Article</span>
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </article>

        {/* Secondary stories: balanced 3-col row on tablet, crisp vertical stack on lg+ */}
        {secondary.length > 0 && (
          <div className="lg:divide-news-rule grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-6 lg:col-span-5 lg:grid-cols-1 lg:gap-0 lg:divide-y">
            {secondary.map((article, idx) => {
              const title = cleanText(article.title);
              const excerpt = cleanText(article.excerpt);
              const spacingClass =
                idx === 0 ? "lg:pb-6" : idx === secondary.length - 1 ? "lg:pt-6" : "lg:py-6";

              return (
                <article
                  key={article.id}
                  className={`group flex flex-col gap-3 sm:grid sm:grid-cols-[minmax(0,1fr)_168px] sm:items-start sm:gap-5 md:flex md:flex-col md:gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_156px] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1fr)_200px] xl:gap-6 2xl:grid-cols-[minmax(0,1fr)_240px] ${spacingClass}`}
                >
                  <Link
                    href={articleHref(article.slug, activeCategorySlug)}
                    className="bg-news-surface relative order-1 block aspect-[16/10] w-full overflow-hidden rounded-xs sm:order-2 md:order-1 lg:order-2"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <ArticleImage
                      src={article.image}
                      alt={title}
                      fallbackVariant="compact"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 240px"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="order-2 flex min-w-0 flex-1 flex-col sm:order-1 md:order-2 lg:order-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <Link
                        href={`/news?category=${article.categorySlug}`}
                        className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-wider uppercase transition-colors sm:text-[13px]"
                      >
                        {article.category}
                      </Link>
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

                    <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-1.5 text-lg leading-[1.26] font-semibold tracking-tight transition-colors lg:text-[1.1875rem] xl:text-xl 2xl:text-[1.3125rem]">
                      <Link href={articleHref(article.slug, activeCategorySlug)}>{title}</Link>
                    </h3>

                    {excerpt && (
                      <p className="text-news-muted mt-2 line-clamp-2 text-xs leading-relaxed sm:text-sm">
                        {excerpt}
                      </p>
                    )}

                    {article.author && (
                      <p className="text-news-meta mt-2 text-xs">By {article.author}</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
