import { strapiGet, getStrapiImageUrl } from "./client";
import { slugify } from "@/lib/slugify";
import type {
  StrapiCollectionResponse,
  StrapiNewsSection,
  StrapiNewsCategory,
} from "@/types/strapi";

export interface NewsCategory {
  id: number;
  documentId: string;
  category: string;
  slug: string;
}

export interface CategoryWithArticles {
  category: NewsCategory;
  articles: NewsArticle[];
}

export interface NewsArticle {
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
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function resolveImage(section: StrapiNewsSection): string {
  if (!section.image) return "https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=800";
  const { formats, url } = section.image;
  const best = formats?.large?.url || formats?.medium?.url || formats?.small?.url || url;
  return getStrapiImageUrl(best);
}

function toNewsArticle(item: StrapiNewsSection): NewsArticle {
  const category = item.news_categories?.[0]?.category ?? "Mining";
  const categorySlug = item.news_categories?.[0]?.slug ?? "mining";
  return {
    id: item.id,
    documentId: item.documentId,
    slug: slugify(item.title),
    title: item.title,
    excerpt: item.short_description ?? "",
    author: (item.author ?? "Mining Discovery").replace(/^by\s*:?\s*/i, "").trim(),
    date: formatDate(item.publish_on ?? item.publishedAt),
    readTime: "5 Mins",
    image: resolveImage(item),
    category,
    categorySlug,
  };
}

function prioritizeTodayArticles(articles: NewsArticle[]): NewsArticle[] {
  const todayStr = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return [...articles].sort((a, b) => {
    const isAToday = a.date === todayStr;
    const isBToday = b.date === todayStr;

    if (isAToday && !isBToday) return -1;
    if (!isAToday && isBToday) return 1;

    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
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
}

const NEWS_POPULATE = {
  "populate[image][fields][0]": "url",
  "populate[image][fields][1]": "formats",
  "populate[news_categories][fields][0]": "category",
  "populate[news_categories][fields][1]": "slug",
} as const;

export interface PaginatedArticles {
  articles: NewsArticle[];
  total: number;
  pageCount: number;
}

export async function getNewsArticlesPaginated(
  page = 1,
  pageSize = 10,
  categorySlug?: string
): Promise<PaginatedArticles> {
  try {
    const params: Record<string, string | number | boolean> = {
      ...NEWS_POPULATE,
      "pagination[page]": page,
      "pagination[pageSize]": pageSize,
      "sort[0]": "publish_on:desc",
      "sort[1]": "id:desc", // tiebreaker: keeps pages from overlapping when publish_on ties
    };
    if (categorySlug) {
      params["filters[news_categories][slug][$eq]"] = categorySlug;
    }
    const data = await strapiGet<StrapiCollectionResponse<StrapiNewsSection>>("/news-sections", {
      params,
      next: { revalidate: 60 },
    });
    return {
      articles: prioritizeTodayArticles((data.data ?? []).map(toNewsArticle)),
      total: data.meta?.pagination?.total ?? 0,
      pageCount: data.meta?.pagination?.pageCount ?? 1,
    };
  } catch {
    return { articles: [], total: 0, pageCount: 0 };
  }
}

export async function getNewsArticles(limit = 10): Promise<NewsArticle[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiNewsSection>>("/news-sections", {
      params: {
        ...NEWS_POPULATE,
        "pagination[limit]": limit,
        "sort[0]": "publish_on:desc",
      },
    });
    return prioritizeTodayArticles((data.data ?? []).map(toNewsArticle));
  } catch {
    return [];
  }
}

export async function getNewsByCategory(categorySlug: string, limit = 5): Promise<NewsArticle[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiNewsSection>>("/news-sections", {
      params: {
        ...NEWS_POPULATE,
        "filters[news_categories][slug][$eq]": categorySlug,
        "pagination[limit]": limit,
        "sort[0]": "publish_on:desc",
      },
    });
    return prioritizeTodayArticles((data.data ?? []).map(toNewsArticle));
  } catch {
    return [];
  }
}

export async function getNewsCategories(): Promise<NewsCategory[]> {
  try {
    const data = await strapiGet<StrapiCollectionResponse<StrapiNewsCategory>>("/news-categories", {
      params: {
        "fields[0]": "category",
        "fields[1]": "slug",
        "pagination[limit]": 20,
        "sort[0]": "category:asc",
      },
    });
    return (data.data ?? []).map((item) => ({
      id: item.id,
      documentId: item.documentId,
      category: item.category,
      slug: item.slug,
    }));
  } catch {
    return [];
  }
}

export async function getArticleByDocumentId(
  documentId: string
): Promise<(NewsArticle & { body: string | null }) | null> {
  try {
    const data = await strapiGet<{ data: StrapiNewsSection }>(`/news-sections/${documentId}`, {
      params: {
        ...NEWS_POPULATE,
      },
    });
    if (!data.data) return null;
    return { ...toNewsArticle(data.data), body: data.data.description ?? null };
  } catch {
    return null;
  }
}

export async function getAllCategoryData(articlesPerCategory = 5): Promise<CategoryWithArticles[]> {
  const categories = await getNewsCategories();
  if (categories.length === 0) return [];

  const results = await Promise.all(
    categories.map(async (category) => ({
      category,
      articles: await getNewsByCategory(category.slug, articlesPerCategory),
    }))
  );

  return results.filter((c) => c.articles.length > 0);
}

function normalizeSlugForComparison(slug: string): string {
  // Remove common stop words and normalize for flexible matching
  return slug
    .toLowerCase()
    .replace(/-\d+-/g, "-") // Remove numbers surrounded by hyphens
    .replace(/-\d+$/g, "") // Remove trailing numbers
    .replace(/[^a-z0-9]/g, ""); // Remove all non-alphanumeric chars
}

/**
 * Fetch the COMPLETE list of news articles (title + documentId only) by
 * paginating through every page. A single `pagination[limit]` request is
 * capped by Strapi, so older articles fall outside the returned slice and
 * their slugs can never be matched — the cause of intermittent 404s.
 */
async function fetchAllNewsCandidates(): Promise<
  { documentId: string; title: string; slug: string }[]
> {
  const pageSize = 100; // safely within Strapi's per-page cap
  const maxPages = 50; // hard stop: up to 5000 articles
  const candidates: { documentId: string; title: string; slug: string }[] = [];

  let page = 1;
  let pageCount = 1;
  do {
    const data = await strapiGet<StrapiCollectionResponse<StrapiNewsSection>>("/news-sections", {
      params: {
        "fields[0]": "title",
        "pagination[page]": page,
        "pagination[pageSize]": pageSize,
        "sort[0]": "publish_on:desc",
      },
    });

    for (const item of data.data ?? []) {
      candidates.push({
        documentId: item.documentId,
        title: item.title,
        slug: slugify(item.title),
      });
    }

    pageCount = data.meta?.pagination?.pageCount ?? 1;
    page += 1;
  } while (page <= pageCount && page <= maxPages);

  return candidates;
}

/**
 * Last-resort lookup that does not depend on the candidate list being
 * complete: try the slug as a documentId, then a fuzzy title search.
 */
async function findArticleByDirectLookup(
  slug: string
): Promise<(NewsArticle & { body: string | null }) | null> {
  // 1) The incoming slug may actually be a Strapi documentId. Only attempt this
  // when the slug *looks* like one (alphanumeric, no hyphens) — a normal article
  // slug would otherwise trigger a guaranteed-404 GET /news-sections/<slug>.
  if (/^[a-z0-9]{16,}$/i.test(slug)) {
    const byId = await getArticleByDocumentId(slug);
    if (byId) return byId;
  }

  // 2) Fuzzy title search built from the slug
  try {
    const titleFilter = slug.replace(/-/g, " ").slice(0, 40);
    const byTitle = await strapiGet<StrapiCollectionResponse<StrapiNewsSection>>("/news-sections", {
      params: {
        "filters[title][$containsi]": titleFilter,
        ...NEWS_POPULATE,
        "pagination[limit]": 5,
        "sort[0]": "publish_on:desc",
      },
    });
    const rows = byTitle.data ?? [];
    // Only accept a result whose title actually maps back to the requested slug.
    // Never fall back to the first title-contains hit — that would serve an
    // unrelated article under a bogus URL (HTTP 200) instead of a real 404.
    const normalizedSearch = normalizeSlugForComparison(slug);
    const chosen =
      rows.find((r) => slugify(r.title) === slug) ??
      rows.find((r) => normalizeSlugForComparison(slugify(r.title)) === normalizedSearch);
    if (chosen) return { ...toNewsArticle(chosen), body: chosen.description ?? null };
  } catch {
    // ignore — fall through to null
  }

  return null;
}

export async function getArticleBySlug(
  slug: string
): Promise<(NewsArticle & { body: string | null }) | null> {
  try {
    // Build the full candidate list across all pages so every article — not
    // just the most recent page — is matchable.
    const candidates = await fetchAllNewsCandidates();
    const normalizedSearchSlug = normalizeSlugForComparison(slug);

    // Try exact match first
    let matchingArticle = candidates.find((article) => article.slug === slug);

    // If no exact match, try normalized match
    if (!matchingArticle) {
      matchingArticle = candidates.find(
        (article) => normalizeSlugForComparison(article.slug) === normalizedSearchSlug
      );
    }

    // If still no match, try matching by checking if the URL slug contains the article slug or vice versa
    if (!matchingArticle) {
      matchingArticle = candidates.find((article) => {
        const articleSlugNorm = normalizeSlugForComparison(article.slug);
        const searchSlugNorm = normalizedSearchSlug;
        // Check if one contains the other (for truncated slugs)
        return (
          articleSlugNorm.includes(searchSlugNorm.slice(0, 30)) ||
          searchSlugNorm.includes(articleSlugNorm.slice(0, 30))
        );
      });
    }

    if (matchingArticle) {
      const full = await getArticleByDocumentId(matchingArticle.documentId);
      if (full) return full;
    }

    // No match in the list (or the full fetch failed) — fall back to a direct
    // lookup instead of immediately 404ing.
    return await findArticleByDirectLookup(slug);
  } catch {
    // The candidate-list fetch itself failed; still attempt a direct lookup.
    try {
      return await findArticleByDirectLookup(slug);
    } catch {
      return null;
    }
  }
}
