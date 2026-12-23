import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiImage } from "@/types/strapi";

// ── Raw Strapi shape ─────────────────────────────────────────────────────────

interface StrapiOurArticle {
  id: number;
  documentId: string;
  Title: string;
  Slug: string | null;
  Description: string | null;
  publishDate: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  coverImage: StrapiImage | null;
  pdf: {
    id: number;
    url: string;
  } | null;
}

// ── Public types (mirror NewsArticle so existing components work) ─────────────

export interface OurArticle {
  id: number;
  documentId: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  category: string;
  categorySlug: string;
  pdfUrl: string | null;
}

export interface PaginatedOurArticles {
  articles: OurArticle[];
  total: number;
  pageCount: number;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function resolveImage(item: StrapiOurArticle): string {
  if (!item.coverImage) return "https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=800";
  const { formats, url } = item.coverImage;
  const best = formats?.large?.url || formats?.medium?.url || formats?.small?.url || url;
  return getStrapiImageUrl(best);
}

function toOurArticle(item: StrapiOurArticle): OurArticle {
  return {
    id: item.id,
    documentId: item.documentId,
    slug: item.Slug ?? item.documentId,
    title: item.Title,
    excerpt: item.Description ?? "",
    author: "Mining Discovery",
    date: formatDate(item.publishDate ?? item.publishedAt ?? item.createdAt),
    readTime: "5 Mins",
    image: resolveImage(item),
    category: "Articles",
    categorySlug: "articles",
    pdfUrl: item.pdf?.url ? getStrapiImageUrl(item.pdf.url) : null,
  };
}

// ── API functions ─────────────────────────────────────────────────────────────

const OUR_ARTICLE_POPULATE = {
  "populate[coverImage][fields][0]": "url",
  "populate[coverImage][fields][1]": "formats",
  "populate[pdf][fields][0]": "url",
} as const;

export async function getOurArticlesPaginated(
  page = 1,
  pageSize = 12
): Promise<PaginatedOurArticles> {
  try {
    const params: Record<string, string | number | boolean> = {
      ...OUR_ARTICLE_POPULATE,
      "pagination[page]": page,
      "pagination[pageSize]": pageSize,
      "sort[0]": "publishedAt:desc",
    };

    const data = await strapiGet<StrapiCollectionResponse<StrapiOurArticle>>(
      "/our-artciles",
      { params, next: { revalidate: 60 } }
    );

    return {
      articles: (data.data ?? []).map(toOurArticle),
      total: data.meta?.pagination?.total ?? 0,
      pageCount: data.meta?.pagination?.pageCount ?? 1,
    };
  } catch {
    return { articles: [], total: 0, pageCount: 0 };
  }
}

export async function getOurArticleByDocumentId(
  documentId: string
): Promise<OurArticle | null> {
  try {
    const params: Record<string, string | number | boolean> = {
      "filters[documentId][$eq]": documentId,
      ...OUR_ARTICLE_POPULATE,
    };

    const data = await strapiGet<StrapiCollectionResponse<StrapiOurArticle>>(
      `/our-artciles`,
      { params }
    );
    if (!data.data || data.data.length === 0) return null;
    return toOurArticle(data.data[0]);
  } catch {
    return null;
  }
}
