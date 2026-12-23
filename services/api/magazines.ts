import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiMagazine } from "@/types/strapi";

export interface Magazine {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  description: string | null;
  coverImage: string;
  publishDate: string;
  buttonText: string | null;
  buttonLink: string | null;
  pdfUrl: string | null;
  features: string | null;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function resolveCoverImage(item: StrapiMagazine): string {
  if (!item.coverImage) return "";
  const { formats, url } = item.coverImage;
  const best = formats?.large?.url || formats?.medium?.url || formats?.small?.url || url;
  return getStrapiImageUrl(best);
}

function toMagazine(item: StrapiMagazine): Magazine {
  return {
    id: item.id,
    documentId: item.documentId,
    title: item.Title,
    slug: item.Slug,
    description: item.Description ?? null,
    coverImage: resolveCoverImage(item),
    publishDate: formatDate(item.publishDate ?? item.publishedAt),
    buttonText: item.buttonText ?? null,
    buttonLink: item.buttonLink ?? null,
    pdfUrl: item.pdf?.url ? getStrapiImageUrl(item.pdf.url) : null,
    features: item.features ?? null,
  };
}

const MAGAZINE_POPULATE = {
  "populate[coverImage][fields][0]": "url",
  "populate[coverImage][fields][1]": "formats",
  "populate[pdf][fields][0]": "url",
} as const;

export async function getMagazineByDocumentId(documentId: string): Promise<Magazine | null> {
  try {
    const data = await strapiGet<{ data: StrapiMagazine }>(`/magazines/${documentId}`, {
      params: {
        ...MAGAZINE_POPULATE,
      },
    });
    if (!data.data) return null;
    return toMagazine(data.data);
  } catch {
    return null;
  }
}

export async function getMagazines(limit = 20): Promise<Magazine[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiMagazine>>("/magazines", {
      params: {
        ...MAGAZINE_POPULATE,
        "pagination[limit]": limit,
        "sort[0]": "publishDate:desc",
      },
    });
    return (data.data ?? []).map(toMagazine);
  } catch {
    return [];
  }
}
