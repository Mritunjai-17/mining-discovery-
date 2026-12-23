import { MetadataRoute } from "next";
import { strapiGet } from "@/services/api/client";
import type { StrapiCollectionResponse } from "@/types/strapi";
import { slugify } from "@/lib/slugify";
import { getMagazines } from "@/services/api/magazines";
import { getPostNewsletters } from "@/services/api/newsletters";
import { getCompanyProfiles } from "@/services/api/company-profiles";
import { getCeoProfiles } from "@/services/api/ceo-profiles";
import { services } from "@/config/content/services";

// Without this the sitemap is built once at deploy time and never refreshed.
export const revalidate = 3600;
// ~33 Strapi pages at 1-3s each; Vercel's default function limit would cut generation short.
export const maxDuration = 60;

// Strapi caps a request at 100 items and is slow, so the sitemap fetches only
// title + date, 100 per page, five pages at a time.
type NewsRow = { title: string; publish_on?: string | null; publishedAt?: string | null };

function newsPage(page: number) {
  return strapiGet<StrapiCollectionResponse<NewsRow>>("/news-sections", {
    params: {
      "fields[0]": "title",
      "fields[1]": "publish_on",
      "fields[2]": "publishedAt",
      "pagination[page]": page,
      "pagination[pageSize]": 100,
      "sort[0]": "publish_on:desc",
      "sort[1]": "id:desc", // tiebreaker so pages don't overlap
    },
  }).catch(() => null); // ponytail: a timed-out page drops ~100 URLs until the next revalidate instead of failing the whole sitemap
}

async function getAllNews(): Promise<NewsRow[]> {
  const first = await newsPage(1);
  const pageCount = first?.meta?.pagination?.pageCount ?? 0;
  const rows = [...(first?.data ?? [])];
  for (let p = 2; p <= pageCount; p += 5) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(5, pageCount - p + 1) }, (_, i) => newsPage(p + i))
    );
    for (const res of batch) rows.push(...(res?.data ?? []));
  }
  return rows;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.miningdiscovery.com";

  // List of main static routes
  const staticRoutes = [
    "",
    "/about-us",
    "/contact",
    "/submit-news",
    "/services",
    "/ceo-profiles",
    "/company-profiles",
    "/newsletter",
    "/magazine",
    "/news"
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/news" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  try {
    // Fetch dynamic content
    const [
      newsArticles,
      magazines,
      newsletters,
      companyProfiles,
      ceoProfiles,
    ] = await Promise.all([
      getAllNews(),
      getMagazines(100),
      getPostNewsletters(undefined, 100),
      getCompanyProfiles(100),
      getCeoProfiles(100),
    ]);

    const newsEntries: MetadataRoute.Sitemap = newsArticles.map((article) => ({
      url: `${baseUrl}/news/${slugify(article.title)}`,
      lastModified: new Date(article.publish_on || article.publishedAt || new Date()),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

    const magazineEntries: MetadataRoute.Sitemap = magazines.map((mag) => ({
      url: `${baseUrl}/magazine/${mag.documentId}`,
      lastModified: new Date(mag.publishDate || new Date()),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

    const newsletterEntries: MetadataRoute.Sitemap = newsletters.map((newsletter) => ({
      url: `${baseUrl}/newsletter/${newsletter.documentId}`,
      lastModified: new Date(newsletter.date || new Date()),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

    const companyEntries: MetadataRoute.Sitemap = companyProfiles.map((company) => ({
      url: `${baseUrl}/company-profiles/${company.documentId}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    }));

    const ceoEntries: MetadataRoute.Sitemap = ceoProfiles.map((ceo) => ({
      url: `${baseUrl}/ceo-profiles/${ceo.documentId}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    }));

    const serviceEntries: MetadataRoute.Sitemap = services.map((service) => ({
      url: `${baseUrl}/services/${service.id}`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.7,
    }));

    const all = [
      ...staticEntries,
      ...serviceEntries,
      ...newsEntries,
      ...magazineEntries,
      ...newsletterEntries,
      ...companyEntries,
      ...ceoEntries,
    ];
    // Articles with identical titles slugify to the same URL; Google rejects duplicate <loc>s.
    const seen = new Set<string>();
    return all.filter((e) => !seen.has(e.url) && seen.add(e.url));
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return staticEntries; // Fallback to static if API fails
  }
}
