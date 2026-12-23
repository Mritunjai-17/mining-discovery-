"use server";

import {
  getOurArticlesPaginated,
  type PaginatedOurArticles,
} from "@/services/api/our-articles";

export async function fetchMoreOurArticles(
  page: number,
  pageSize: number
): Promise<PaginatedOurArticles> {
  return getOurArticlesPaginated(page, pageSize);
}
