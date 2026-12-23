import Link from "next/link";
import { ArrowRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import type { NewsArticle } from "@/services/api/news";

interface CategorySectionProps {
  categoryName: string;
  categorySlug: string;
  articles: NewsArticle[];
  variant?: "split" | "grid";
}

function EditorialCategoryHeader({
  categoryName,
  categorySlug,
}: {
  categoryName: string;
  categorySlug: string;
}) {
  return (
    <div className="border-editorial-border mb-6 flex items-baseline justify-between border-b pb-3">
      <h2 className="text-brand-navy text-2xl font-bold tracking-tight sm:text-[26px]">
        {categoryName}
      </h2>
      <Link
        href={`/news?category=${categorySlug}`}
        className="text-brand-bronze hover:text-brand-navy inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline"
      >
        <span>View all</span>
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

function CompactListItem({ article }: { article: NewsArticle }) {
  return (
    <article className="border-editorial-border border-b py-4 first:pt-0 last:border-b-0 last:pb-0">
      <Link href={`/news/${article.slug}`} className="group flex items-start gap-3.5">
        <div className="min-w-0 flex-1">
          <h3 className="text-editorial-text text-[16px] leading-[1.38] font-bold group-hover:underline">
            {article.title}
          </h3>
          <div className="text-editorial-meta mt-1.5 flex flex-wrap items-center gap-x-2 text-xs">
            {article.date && <time>{article.date}</time>}
            {article.author && (
              <>
                <span aria-hidden="true">·</span>
                <span>By {article.author}</span>
              </>
            )}
          </div>
        </div>
        <div className="bg-editorial-surface relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[4px]">
          <OptimizedImage
            src={article.image}
            alt={article.title}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="96px"
          />
        </div>
      </Link>
    </article>
  );
}

export default function CategorySection({
  categoryName,
  categorySlug,
  articles,
  variant = "split",
}: CategorySectionProps) {
  if (articles.length === 0) return null;

  const featured = articles[0];
  const supporting = articles.slice(1, 5);

  if (variant === "grid") {
    const gridItems = articles.slice(0, 4);
    return (
      <section className="w-full py-10">
        <EditorialCategoryHeader categoryName={categoryName} categorySlug={categorySlug} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {gridItems.map((article) => (
            <article key={article.id} className="group flex flex-col">
              <Link
                href={`/news/${article.slug}`}
                className="bg-editorial-surface relative aspect-[3/2] w-full overflow-hidden rounded-[4px]"
              >
                <OptimizedImage
                  src={article.image}
                  alt={article.title}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </Link>
              <span className="text-brand-bronze mt-3 text-xs font-semibold">{categoryName}</span>
              <h3 className="text-editorial-text mt-1 text-[17px] leading-[1.35] font-bold">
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
      </section>
    );
  }

  return (
    <section className="w-full py-10">
      <EditorialCategoryHeader categoryName={categoryName} categorySlug={categorySlug} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
        {/* Featured story */}
        <article className="group lg:border-editorial-border grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] lg:border-r lg:pr-8">
          <Link
            href={`/news/${featured.slug}`}
            className="bg-editorial-surface relative aspect-[3/2] w-full overflow-hidden rounded-[4px] sm:aspect-[4/3] sm:h-full"
          >
            <OptimizedImage
              src={featured.image}
              alt={featured.title}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 100vw, 28vw"
            />
          </Link>

          <div className="flex flex-col justify-between">
            <div>
              <span className="text-brand-bronze text-xs font-semibold">{categoryName}</span>
              <h3 className="text-editorial-text mt-1 text-xl leading-[1.28] font-bold sm:text-[22px]">
                <Link href={`/news/${featured.slug}`} className="group-hover:underline">
                  {featured.title}
                </Link>
              </h3>
              <div className="text-editorial-meta mt-2 flex flex-wrap items-center gap-x-2 text-xs">
                {featured.date && <time>{featured.date}</time>}
                {featured.author && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>By {featured.author}</span>
                  </>
                )}
              </div>
              {featured.excerpt && (
                <p className="text-editorial-secondary mt-3 line-clamp-3 text-sm leading-[1.6]">
                  {featured.excerpt}
                </p>
              )}
            </div>

            <Link
              href={`/news/${featured.slug}`}
              className="text-brand-navy hover:text-brand-bronze mt-4 inline-flex w-fit items-center gap-1.5 text-xs font-semibold transition-colors hover:underline"
            >
              <span>Read story</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </article>

        {/* Supporting stories list */}
        <div className="flex flex-col">
          {supporting.map((article) => (
            <CompactListItem key={article.id} article={article} />
          ))}
        </div>
      </div>
    </section>
  );
}
