import Link from "next/link";
import type { NewsArticle } from "@/services/api/news";

interface NewsTickerProps {
  articles: NewsArticle[];
}

export default function NewsTicker({ articles }: NewsTickerProps) {
  if (articles.length === 0) return null;

  const items = [...articles, ...articles];

  return (
    <div className="flex w-full items-stretch overflow-hidden border-b border-gray-200 bg-brand-ticker-bg">
      {/* "LATEST NEWS" label */}
      <div className="bg-navy flex shrink-0 items-center px-5 py-2.5 z-10 relative">
        <span className="text-white text-xs font-extrabold tracking-widest whitespace-nowrap uppercase">
          Latest News
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div className="animate-news-ticker flex w-max items-center gap-0">
          {items.map((article, i) => (
            <Link
              key={i}
              href={`/news/${article.slug}`}
              className="group flex shrink-0 items-center gap-3 px-6 py-2.5"
            >
              <span aria-hidden="true" className="text-brand-bronze">&#9654;</span>
              <span className="text-brand-body group-hover:text-brand-bronze text-sm font-medium whitespace-nowrap transition-colors">
                {article.title}
              </span>
              <span aria-hidden="true" className="text-brand-meta">|</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
