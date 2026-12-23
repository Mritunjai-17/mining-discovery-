import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiProject } from "@/types/strapi";

export interface Project {
  id: number;
  documentId: string;
  title: string;
  description: string | null;
  author: string | null;
  image: string;
}

function toProject(item: StrapiProject): Project {
  const img = item.project_image;
  const best = img?.formats?.medium?.url || img?.formats?.small?.url || img?.url || null;

  return {
    id: item.id,
    documentId: item.documentId,
    title: item.project_title,
    description: item.shortDescription,
    author: item.author,
    image: getStrapiImageUrl(best),
  };
}

export async function getProjects(limit = 5): Promise<Project[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiProject>>("/projects", {
      params: {
        "populate[project_image][fields][0]": "url",
        "populate[project_image][fields][1]": "formats",
        "pagination[limit]": limit,
        "sort[0]": "publishedAt:desc",
      },
    });
    return (data.data ?? []).map(toProject);
  } catch {
    return [];
  }
}
