import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiCompanyProfile } from "@/types/strapi";

export interface CompanyProfile {
  id: number;
  documentId: string;
  title: string;
  bio: string;
  coverImage: string;
  pdfUrl: string | null;
}

function toCompanyProfile(item: StrapiCompanyProfile): CompanyProfile {
  const coverImg = item.cover_image?.[0];
  const coverUrl =
    coverImg?.formats?.large?.url ?? coverImg?.formats?.medium?.url ?? coverImg?.url ?? null;

  const pdfUrl = item.companyPdf?.[0]?.url ?? null;

  return {
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    bio: item.shortDescription?.trim() ?? "",
    coverImage: getStrapiImageUrl(coverUrl),
    pdfUrl: pdfUrl ? getStrapiImageUrl(pdfUrl) : null,
  };
}

const POPULATE = {
  "populate[companyPdf][fields][0]": "url",
  "populate[companyPdf][fields][1]": "name",
  "populate[cover_image][fields][0]": "url",
  "populate[cover_image][fields][1]": "formats",
} as const;

export async function getCompanyProfiles(limit = 25): Promise<CompanyProfile[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiCompanyProfile>>(
      "/company-profiles",
      {
        params: {
          ...POPULATE,
          "pagination[limit]": limit,
          "sort[0]": "publishedAt:desc",
        },
      }
    );
    return (data.data ?? []).map(toCompanyProfile);
  } catch {
    return [];
  }
}

export interface PaginatedCompanyProfiles {
  profiles: CompanyProfile[];
  total: number;
  pageCount: number;
}

export async function getCompanyProfilesPaginated(
  page = 1,
  pageSize = 9
): Promise<PaginatedCompanyProfiles> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiCompanyProfile>>(
      "/company-profiles",
      {
        params: {
          ...POPULATE,
          "pagination[page]": page,
          "pagination[pageSize]": pageSize,
          "sort[0]": "publishedAt:desc",
        },
      }
    );
    return {
      profiles: (data.data ?? []).map(toCompanyProfile),
      total: data.meta?.pagination?.total ?? 0,
      pageCount: data.meta?.pagination?.pageCount ?? 1,
    };
  } catch {
    return { profiles: [], total: 0, pageCount: 0 };
  }
}

export async function getCompanyProfileByDocumentId(
  documentId: string
): Promise<CompanyProfile | null> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiCompanyProfile>>(
      `/company-profiles`,
      {
        params: {
          "filters[documentId][$eq]": documentId,
          ...POPULATE,
        },
      }
    );
    if (!data.data || data.data.length === 0) return null;
    return toCompanyProfile(data.data[0]);
  } catch {
    return null;
  }
}
