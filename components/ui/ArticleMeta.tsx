import { Calendar, Clock, User } from "lucide-react";

interface ArticleMetaProps {
  author?: string;
  date: string;
  readTime?: string;
  justify?: "start" | "between" | "center";
  className?: string;
}

const justifyClasses: Record<NonNullable<ArticleMetaProps["justify"]>, string> = {
  start: "justify-start",
  between: "justify-between",
  center: "justify-center",
};

export default function ArticleMeta({
  author,
  date,
  readTime,
  justify = "start",
  className = "",
}: ArticleMetaProps) {
  return (
    <div
      className={`text-brand-meta mt-3 flex w-full flex-wrap items-center gap-4 text-xs font-semibold tracking-wide uppercase ${justifyClasses[justify]} ${className}`}
    >
      {author ? (
        <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
          <User className="h-4 w-4" />
          <span>by {author}</span>
        </div>
      ) : null}

      <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
        <Calendar className="h-4 w-4" />
        <span>{date}</span>
      </div>

      {readTime ? (
        <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
          <Clock className="h-4 w-4" />
          <span>{readTime}</span>
        </div>
      ) : null}
    </div>
  );
}
