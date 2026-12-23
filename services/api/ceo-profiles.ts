import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiCeoProfile } from "@/types/strapi";

export interface CeoProfile {
  id: number;
  documentId: string;
  name: string;
  designation: string;
  bio: string;
  headshot: string;
  coverImage: string;
  pdfUrl: string | null;
}

function toCeoProfile(item: StrapiCeoProfile): CeoProfile {
  const coverImg = item.cover_image?.[0];
  const coverUrl =
    coverImg?.formats?.large?.url ?? coverImg?.formats?.medium?.url ?? coverImg?.url ?? null;

  const headshotUrl = item.ceo_image?.url ?? null;
  const pdfUrl = item.ceo_pdf?.[0]?.url ?? null;

  return {
    id: item.id,
    documentId: item.documentId,
    name: item.name,
    designation: item.designation,
    bio: item.shortDescription?.trim() ?? "",
    headshot: getStrapiImageUrl(headshotUrl),
    coverImage: getStrapiImageUrl(coverUrl),
    pdfUrl: pdfUrl ? getStrapiImageUrl(pdfUrl) : null,
  };
}

const POPULATE = {
  "populate[ceo_image][fields][0]": "url",
  "populate[ceo_image][fields][1]": "formats",
  "populate[ceo_pdf][fields][0]": "url",
  "populate[ceo_pdf][fields][1]": "name",
  "populate[cover_image][fields][0]": "url",
  "populate[cover_image][fields][1]": "formats",
} as const;

export async function getCeoProfiles(limit = 25): Promise<CeoProfile[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiCeoProfile>>("/ceo-profiles", {
      params: {
        ...POPULATE,
        "pagination[limit]": limit,
        "sort[0]": "publishedAt:desc",
      },
    });
    return (data.data ?? []).map(toCeoProfile);
  } catch {
    return [];
  }
}

export interface PaginatedCeoProfiles {
  profiles: CeoProfile[];
  total: number;
  pageCount: number;
}

export async function getCeoProfilesPaginated(
  page = 1,
  pageSize = 8
): Promise<PaginatedCeoProfiles> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiCeoProfile>>("/ceo-profiles", {
      params: {
        ...POPULATE,
        "pagination[page]": page,
        "pagination[pageSize]": pageSize,
        "sort[0]": "publishedAt:desc",
      },
    });
    return {
      profiles: (data.data ?? []).map(toCeoProfile),
      total: data.meta?.pagination?.total ?? 0,
      pageCount: data.meta?.pagination?.pageCount ?? 1,
    };
  } catch {
    return { profiles: [], total: 0, pageCount: 0 };
  }
}

export async function getCeoProfileByDocumentId(documentId: string): Promise<CeoProfile | null> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiCeoProfile>>(`/ceo-profiles`, {
      params: {
        "filters[documentId][$eq]": documentId,
        ...POPULATE,
      },
    });
    if (!data.data || data.data.length === 0) return null;
    return toCeoProfile(data.data[0]);
  } catch {
    return null;
  }
}
