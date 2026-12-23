"use client";

import { useCallback } from "react";
import { useInfiniteFeed } from "@/hooks/useInfiniteFeed";
import { fetchMoreNewsletters } from "@/app/actions/documents";
import { fetchMoreOurArticles } from "@/app/actions/our-articles";
import type { NewsletterPost } from "@/services/api/newsletters";
import type { OurArticle } from "@/services/api/our-articles";
import BookshelfBase from "./BookshelfBase";
import type { BookshelfItem } from "./BookshelfBase";

type BookshelfType = "newsletter" | "ourArticle";

interface BookshelfProps {
  type: BookshelfType;
  initialItems: NewsletterPost[] | OurArticle[];
  initialTotal: number;
  initialPageCount: number;
  categorySlug?: string;
}

const PAGE_SIZE = 12;

const CONFIG = {
  newsletter: {
    emptyMessage: "No issues on the shelf yet.",
    toItem: (n: NewsletterPost): BookshelfItem => ({
      id: n.id,
      documentId: n.documentId,
      title: n.title,
      coverImage: n.coverImage ?? null,
      date: n.date,
      badge: n.category ?? null,
      href: `/newsletter/${n.documentId}`,
    }),
  },
  ourArticle: {
    emptyMessage: "No articles on the shelf yet.",
    toItem: (a: OurArticle): BookshelfItem => ({
      id: a.id,
      documentId: a.documentId,
      title: a.title,
      coverImage: a.image ?? null,
      date: a.date,
      badge: a.category ?? null,
      href: `/article/${a.documentId}`,
    }),
  },
} as const;

export default function Bookshelf({
  type,
  initialItems,
  initialTotal,
  initialPageCount,
  categorySlug,
}: BookshelfProps) {
  const fetchFn = useCallback(
    async (page: number) => {
      if (type === "newsletter") {
        const res = await fetchMoreNewsletters(page, PAGE_SIZE, categorySlug);
        return { items: res.newsletters, pageCount: res.pageCount };
      }
      const res = await fetchMoreOurArticles(page, PAGE_SIZE);
      return { items: res.articles, pageCount: res.pageCount };
    },
    [type, categorySlug],
  );

  const { items, loading, hasMore, sentinelRef } = useInfiniteFeed<
    NewsletterPost | OurArticle
  >(initialItems, initialPageCount, fetchFn, [type, categorySlug]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookshelfItems = items.map((item) => CONFIG[type].toItem(item as any));

  return (
    <BookshelfBase
      items={bookshelfItems}
      variant="newsletter"
      mode="grouped"
      groupBy="month"
      emptyMessage={CONFIG[type].emptyMessage}
      totalCount={initialTotal}
      sentinelRef={sentinelRef}
      loading={loading}
      hasMore={hasMore}
    />
  );
}
