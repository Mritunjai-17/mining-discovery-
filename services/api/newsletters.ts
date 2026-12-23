import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiPostNewsletter } from "@/types/strapi";

export interface NewsletterPost {
  id: number;
  documentId: string;
  title: string;
  description: string | null;
  coverImage: string;
  pdfUrl: string | null;
  category: string;
  categorySlug: string;
  date: string;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function toNewsletterPost(item: StrapiPostNewsletter): NewsletterPost {
  const img = item.coverImage;
  const best =
    img?.formats?.large?.url ||
    img?.formats?.medium?.url ||
    img?.formats?.small?.url ||
    img?.url ||
    null;

  return {
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    description: item.description,
    coverImage: getStrapiImageUrl(best),
    pdfUrl: item.pdfFile?.url ? getStrapiImageUrl(item.pdfFile.url) : null,
    category: item.newsletter_category?.name ?? "Newsletter",
    categorySlug: item.newsletter_category?.slug ?? "",
    date: formatDate(item.publishedAt ?? item.createdAt),
  };
}

const NEWSLETTER_POPULATE = {
  "populate[coverImage][fields][0]": "url",
  "populate[coverImage][fields][1]": "formats",
  "populate[pdfFile][fields][0]": "url",
  "populate[newsletter_category][fields][0]": "name",
  "populate[newsletter_category][fields][1]": "slug",
} as const;

export async function getPostNewsletters(
  categorySlug?: string,
  limit = 24
): Promise<NewsletterPost[]> {
  try {
    const params: Record<string, string | number | boolean> = {
      ...NEWSLETTER_POPULATE,
      "pagination[limit]": limit,
      "sort[0]": "publishedAt:desc",
    };

    if (categorySlug) {
      params["filters[newsletter_category][slug][$eq]"] = categorySlug;
    }

    const data = await strapiGet<StrapiCollectionResponse<StrapiPostNewsletter>>(
      "/post-newsletters",
      { params }
    );
    return (data.data ?? []).map(toNewsletterPost);
  } catch {
    return [];
  }
}

export interface PaginatedNewsletters {
  newsletters: NewsletterPost[];
  total: number;
  pageCount: number;
}

export async function getPostNewslettersPaginated(
  page = 1,
  pageSize = 9,
  categorySlug?: string
): Promise<PaginatedNewsletters> {
  try {
    const params: Record<string, string | number | boolean> = {
      ...NEWSLETTER_POPULATE,
      "pagination[page]": page,
      "pagination[pageSize]": pageSize,
      "sort[0]": "publishedAt:desc",
    };

    if (categorySlug) {
      params["filters[newsletter_category][slug][$eq]"] = categorySlug;
    }

    const data = await strapiGet<StrapiCollectionResponse<StrapiPostNewsletter>>(
      "/post-newsletters",
      { params }
    );
    return {
      newsletters: (data.data ?? []).map(toNewsletterPost),
      total: data.meta?.pagination?.total ?? 0,
      pageCount: data.meta?.pagination?.pageCount ?? 1,
    };
  } catch {
    return { newsletters: [], total: 0, pageCount: 0 };
  }
}

export async function getNewsletterByDocumentId(
  documentId: string
): Promise<NewsletterPost | null> {
  try {
    const params: Record<string, string | number | boolean> = {
      "filters[documentId][$eq]": documentId,
      ...NEWSLETTER_POPULATE,
    };

    const data = await strapiGet<StrapiCollectionResponse<StrapiPostNewsletter>>(
      `/post-newsletters`,
      { params }
    );
    if (!data.data || data.data.length === 0) return null;
    return toNewsletterPost(data.data[0]);
  } catch {
    return null;
  }
}
