"use server";

import { getNewsArticlesPaginated, type PaginatedArticles } from "@/services/api/news";

export async function fetchMoreArticles(
  page: number,
  pageSize: number,
  categorySlug?: string
): Promise<PaginatedArticles> {
  return getNewsArticlesPaginated(page, pageSize, categorySlug);
}
