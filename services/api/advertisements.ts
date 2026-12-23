import { strapiGet, getStrapiImageUrl } from "./client";
import type { StrapiCollectionResponse, StrapiAdvertisement } from "@/types/strapi";

export interface Advertisement {
  id: number;
  documentId: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  altText: string;
  link: string;
  verticalBanner: boolean;
}

function toAdvertisement(item: StrapiAdvertisement): Advertisement {
  const img = item.ads_image;
  const bestFormat = img?.formats?.large || img?.formats?.medium || img?.formats?.small || null;
  const best = bestFormat?.url || img?.url || null;

  return {
    id: item.id,
    documentId: item.documentId,
    image: getStrapiImageUrl(best),
    imageWidth: bestFormat?.width ?? img?.width ?? 0,
    imageHeight: bestFormat?.height ?? img?.height ?? 0,
    altText: item.alt_text ?? "Advertisement",
    link: item.ad_url ?? "#",
    verticalBanner: item.vertical_banner === true,
  };
}

export async function getAdvertisements(limit = 10): Promise<Advertisement[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiAdvertisement>>("/advertisements", {
      params: {
        "populate[ads_image][fields][0]": "url",
        "populate[ads_image][fields][1]": "formats",
        "populate[ads_image][fields][2]": "width",
        "populate[ads_image][fields][3]": "height",
        "pagination[limit]": limit,
        "sort[0]": "publishedAt:desc",
      },
    });
    return (data.data ?? []).flatMap((item) => {
      const ad = toAdvertisement(item);
      return ad.image !== "" ? [ad] : [];
    });
  } catch {
    return [];
  }
}
