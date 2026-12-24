import Link from "next/link";
import NewsNewsletterBox from "@/components/features/news/NewsNewsletterBox";
import { unescapeHTML } from "@/lib/toc";
import type { NewsArticle } from "@/services/api/news";

interface ArticleSidebarProps {
  latestArticles: NewsArticle[];
  recommendedArticles: NewsArticle[];
}

/** Reading-page sidebar: numbered latest headlines, cross-category picks, sticky newsletter. */
export default function ArticleSidebar({
  latestArticles,
  recommendedArticles,
}: ArticleSidebarProps) {
  return (
    <aside className="lg:border-news-rule min-w-0 lg:border-l lg:pl-8 xl:pl-10">
      <div className="flex h-full flex-col gap-10">
        {latestArticles.length > 0 && (
          <section aria-label="Latest headlines">
            <div className="border-brand-navy mb-2 border-b-2 pb-2.5">
              <h2 className="font-editorial text-brand-navy text-xl font-semibold tracking-tight">
                Latest Headlines
              </h2>
            </div>
            <ol className="divide-news-rule divide-y">
              {latestArticles.map((story, idx) => (
                <li key={story.id} className="group flex items-start gap-4 py-4 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="font-editorial text-brand-bronze w-7 shrink-0 text-2xl leading-none font-medium tabular-nums"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze text-base leading-snug font-semibold transition-colors xl:text-[1.0625rem]">
                      <Link href={`/news/${story.slug}`}>{unescapeHTML(story.title)}</Link>
                    </h3>
                    {story.date && (
                      <time className="text-news-meta mt-1.5 block text-xs sm:text-[13px]">
                        {story.date}
                      </time>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {recommendedArticles.length > 0 && (
          <section aria-label="Recommended reading">
            <div className="border-brand-navy mb-2 border-b-2 pb-2.5">
              <h2 className="font-editorial text-brand-navy text-xl font-semibold tracking-tight">
                More From Mining Discovery
              </h2>
            </div>
            <div className="divide-news-rule divide-y">
              {recommendedArticles.map((rec) => (
                <article key={rec.id} className="group py-4 last:pb-0">
                  <Link
                    href={`/news?category=${rec.categorySlug}`}
                    className="text-brand-bronze text-xs font-bold tracking-wider uppercase sm:text-[13px]"
                  >
                    {rec.category}
                  </Link>
                  <h3 className="font-editorial text-brand-navy group-hover:text-brand-bronze mt-1 text-base leading-snug font-semibold transition-colors xl:text-[1.0625rem]">
                    <Link href={`/news/${rec.slug}`}>{unescapeHTML(rec.title)}</Link>
                  </h3>
                  {rec.date && (
                    <time className="text-news-meta mt-1 block text-xs sm:text-[13px]">
                      {rec.date}
                    </time>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Stays in view beside long articles instead of leaving an empty column */}
        <div className="lg:sticky lg:top-[96px]">
          <NewsNewsletterBox />
        </div>
      </div>
    </aside>
  );
}
