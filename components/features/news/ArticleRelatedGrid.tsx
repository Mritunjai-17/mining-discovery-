import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ArticleImage from "@/components/features/news/ArticleImage";
import { unescapeHTML } from "@/lib/toc";
import type { NewsArticle } from "@/services/api/news";

interface ArticleRelatedGridProps {
  articles: NewsArticle[];
  categorySlug?: string;
}

/**
 * Editorial Related Stories grid rendered at the bottom of article pages.
 */
export default function ArticleRelatedGrid({ articles, categorySlug }: ArticleRelatedGridProps) {
  if (articles.length === 0) return null;

  return (
    <section
      aria-label="Related stories"
      className="border-brand-navy bg-news-surface mt-16 border-t-2 py-12"
    >
      <div className="homepage-container">
        <div className="border-news-rule mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-4">
          <div>
            <p className="text-brand-bronze text-xs font-bold tracking-widest uppercase sm:text-[13px]">
              Continue Reading
            </p>
            <h2 className="font-editorial text-brand-navy mt-1 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
              Related Stories
            </h2>
          </div>

          <Link
            href={categorySlug ? `/news?category=${categorySlug}` : "/news"}
            className="text-brand-navy hover:text-brand-bronze inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase transition-colors"
          >
            <span>Explore All News</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(0, 6).map((article) => {
            const title = unescapeHTML(article.title);
            const excerpt = unescapeHTML(article.excerpt || "")
              .replace(/<[^>]+>/g, "")
              .trim();
            return (
              <article key={article.id} className="group flex flex-col">
                <Link
                  href={`/news/${article.slug}`}
                  className="bg-news-surface-deep relative block aspect-[16/10] w-full overflow-hidden rounded-xs"
                >
                  <ArticleImage
                    src={article.image}
                    alt={title}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <Link
                      href={`/news?category=${article.categorySlug}`}
                      className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-widest uppercase transition-colors sm:text-[13px]"
                    >
                      {article.category}
                    </Link>
                    {article.date && (
                      <>
                        <span className="text-news-rule-strong" aria-hidden="true">
                          /
                        </span>
                        <time className="text-news-meta text-xs sm:text-[13px]">
                          {article.date}
                        </time>
                      </>
                    )}
                  </div>

                  <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-1.5 text-lg leading-[1.28] font-semibold tracking-tight transition-colors sm:text-xl">
                    <Link href={`/news/${article.slug}`}>{title}</Link>
                  </h3>

                  {excerpt && (
                    <p className="text-news-muted mt-2 line-clamp-2 text-sm leading-relaxed">
                      {excerpt}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
