import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import ArticleShareBar from "@/components/features/news/ArticleShareBar";

interface ArticleHeaderProps {
  title: string;
  slug: string;
  canonicalUrl: string;
  category: string;
  categorySlug: string;
  standfirst?: string;
  authorName: string;
  date: string;
  readingTime: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Magazine-style article header: section label, headline, standfirst, byline and share row. */
export default function ArticleHeader({
  title,
  slug,
  canonicalUrl,
  category,
  categorySlug,
  standfirst,
  authorName,
  date,
  readingTime,
}: ArticleHeaderProps) {
  return (
    <header className="animate-editorial-rise">
      {category && (
        <div className="flex items-center gap-3">
          <span className="bg-brand-gold inline-block h-0.5 w-8" aria-hidden="true" />
          <Link
            href={`/news?category=${categorySlug}`}
            className="text-brand-bronze hover:text-brand-navy text-xs font-bold tracking-widest uppercase transition-colors sm:text-[13px]"
          >
            {category}
          </Link>
        </div>
      )}

      <h1 className="font-editorial text-brand-navy mt-3.5 max-w-[34ch] text-[1.75rem] leading-[1.16] font-semibold tracking-tight text-balance break-words sm:text-[2rem] lg:text-[2.25rem] xl:text-[2.5rem] 2xl:text-[2.75rem] 2xl:leading-[1.12]">
        {title}
      </h1>

      {standfirst && (
        <p className="font-editorial text-news-muted mt-4 max-w-3xl text-[1.0625rem] leading-relaxed sm:text-lg xl:text-[1.1875rem]">
          {standfirst}
        </p>
      )}

      <div className="border-news-rule-strong mt-6 flex flex-col gap-4 border-y py-4 sm:flex-row sm:items-center sm:justify-between xl:mt-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="bg-brand-navy text-brand-gold flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
            >
              {getInitials(authorName)}
            </div>
            <div>
              <p className="text-brand-navy text-[15px] leading-tight font-semibold">
                {authorName}
              </p>
              <p className="text-news-meta mt-0.5 text-xs">Mining Discovery Desk</p>
            </div>
          </div>

          <div className="text-news-meta flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
            {date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" aria-hidden="true" />
                <time>{date}</time>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>{readingTime}</span>
            </span>
          </div>
        </div>

        <ArticleShareBar
          title={title}
          slug={slug}
          category={category}
          date={date}
          url={canonicalUrl}
          orientation="horizontal"
        />
      </div>
    </header>
  );
}
