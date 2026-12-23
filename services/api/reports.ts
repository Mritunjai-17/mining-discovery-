import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiReport } from "@/types/strapi";

export interface Report {
  id: number;
  documentId: string;
  title: string;
  description: string | null;
  author: string | null;
  image: string;
  date: string;
}

function toReport(item: StrapiReport): Report {
  const img = item.reports_image;
  const best = img?.formats?.medium?.url || img?.formats?.small?.url || img?.url || null;

  return {
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    description: item.shortDescription,
    author: item.author,
    image: getStrapiImageUrl(best),
    date: item.publishedAt
      ? new Date(item.publishedAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date(item.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
  };
}

export async function getReports(limit = 6): Promise<Report[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiReport>>("/reports", {
      params: {
        "populate[reports_image][fields][0]": "url",
        "populate[reports_image][fields][1]": "formats",
        "pagination[limit]": limit,
        "sort[0]": "publishedAt:desc",
      },
    });
    return (data.data ?? []).map(toReport);
  } catch {
    return [];
  }
}
