import Link from "next/link";
import type { NewsArticle } from "@/services/api/news";

interface RecommendedReadingProps {
  articles?: NewsArticle[];
}

export default function RecommendedReading({
  articles = [],
}: RecommendedReadingProps) {

  return (
    <div className="mt-6">
      <h3 className="text-xs font-semibold tracking-wider text-gray-600 uppercase">
        Recommended Reading
      </h3>

      <div className="mt-4 space-y-6">
        {articles.map((article, index) => {
          return (
            <Link key={index} href={`/news/${article.slug}`} className="group block">
              <span className="text-xs font-semibold tracking-tight uppercase text-brand-gold">
                {article.category}
              </span>
              <h3 className="text-navy group-hover:text-coral mt-1 text-sm leading-snug font-bold transition-colors">
                {article.title}
              </h3>
              <p className="mt-1 text-xs text-gray-600 uppercase">{article.date}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
