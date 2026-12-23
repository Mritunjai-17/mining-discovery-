import { NextRequest, NextResponse } from "next/server";
import { strapiGet, getStrapiImageUrl } from "@/services/api/client";
import { slugify } from "@/lib/slugify";
import type { StrapiCollectionResponse, StrapiNewsSection } from "@/types/strapi";

export interface SearchResult {
  documentId: string;
  title: string;
  excerpt: string;
  category: string;
  slug: string;
  image: string;
  date: string;
}

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiNewsSection>>("/news-sections", {
      params: {
        "filters[title][$containsi]": query,
        "populate[image][fields][0]": "url",
        "populate[image][fields][1]": "formats",
        "populate[news_categories][fields][0]": "category",
        "pagination[limit]": 6,
        "sort[0]": "publish_on:desc",
      },
    });

    const todayStr = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const results: SearchResult[] = (data.data ?? [])
      .map((item) => {
        const { formats, url } = item.image ?? {};
        const imgUrl = formats?.small?.url || formats?.medium?.url || url;
        return {
          documentId: item.documentId,
          title: item.title,
          excerpt: item.short_description ?? "",
          category: item.news_categories?.[0]?.category ?? "Mining",
          slug: slugify(item.title || item.documentId || ""),
          image: imgUrl ? getStrapiImageUrl(imgUrl) : "",
          date: item.publish_on
            ? new Date(item.publish_on).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "",
        };
      })
      .sort((a, b) => {
        const isAToday = a.date === todayStr;
        const isBToday = b.date === todayStr;

        if (isAToday && !isBToday) return -1;
        if (!isAToday && isBToday) return 1;

        const timeA = a.date ? new Date(a.date).getTime() : 0;
        const timeB = b.date ? new Date(b.date).getTime() : 0;
        const todayTime = new Date(todayStr).getTime();

        const isAFuture = timeA > todayTime;
        const isBFuture = timeB > todayTime;

        if (isAFuture && isBFuture) {
          return timeA - timeB;
        } else if (isAFuture && !isBFuture) {
          return -1;
        } else if (!isAFuture && isBFuture) {
          return 1;
        } else {
          return timeB - timeA;
        }
      });

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] }, { status: 500 });
  }
}
