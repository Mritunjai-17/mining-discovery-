import ArticleShareBar from "@/components/features/news/ArticleShareBar";
import ArticleTocNav from "@/components/features/news/ArticleTocNav";
import type { TOCItem } from "@/lib/toc";

interface ArticleReadingRailProps {
  outline: TOCItem[];
  title: string;
  slug: string;
  category: string;
  date: string;
  url: string;
}

/**
 * Sticky left rail shown beside the article body on wide screens (xl+):
 * an "In this story" outline when the article has sections, plus sharing
 * controls that stay in reach while reading. Hidden below xl, where the
 * outline collapses into the body column and sharing lives in the header.
 */
export default function ArticleReadingRail({
  outline,
  title,
  slug,
  category,
  date,
  url,
}: ArticleReadingRailProps) {
  return (
    <div className="hidden xl:block">
      <div className="sticky top-[104px] space-y-8">
        {outline.length > 0 && <ArticleTocNav items={outline} />}

        <div>
          <p className="border-news-rule text-brand-navy border-b pb-2.5 text-xs font-bold tracking-widest uppercase">
            Share This Story
          </p>
          <div className="mt-3.5">
            <ArticleShareBar
              title={title}
              slug={slug}
              category={category}
              date={date}
              url={url}
              orientation="compact"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
