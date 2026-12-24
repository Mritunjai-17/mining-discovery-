import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Container from "@/components/features/news/NewsContainer";
import JsonLd from "@/components/ui/JsonLd";
import ArticleReadingProgress from "@/components/features/news/ArticleReadingProgress";
import ArticleImage from "@/components/features/news/ArticleImage";
import ArticleShareBar from "@/components/features/news/ArticleShareBar";
import ArticleHeader from "@/components/features/news/ArticleHeader";
import ArticleReadingRail from "@/components/features/news/ArticleReadingRail";
import ArticleNotFound from "@/components/features/news/ArticleNotFound";
import ArticleSidebar from "@/components/features/news/ArticleSidebar";
import ArticleTocNav from "@/components/features/news/ArticleTocNav";
import ArticleHighlights from "@/components/features/news/ArticleHighlights";
import ArticleRelatedGrid from "@/components/features/news/ArticleRelatedGrid";
import {
  getArticleBySlug,
  getNewsArticles,
  getNewsByCategory,
  getNewsCategories,
} from "@/services/api/news";
import { extractStoryHighlights } from "@/lib/articleHighlights";
import {
  anchorBodyTitles,
  extractArticleOutline,
  markStandaloneSubheads,
  removeEmptyParagraphs,
} from "@/lib/articleBody";
import { injectHeadingIds, unescapeHTML } from "@/lib/toc";
import { sanitizeArticleHtml } from "@/lib/sanitizeArticleHtml";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.miningdiscovery.com";

function calculateReadingTime(html: string | null, fallback: string): string {
  if (!html) return fallback;
  const plainText = unescapeHTML(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plainText) return fallback;
  const words = plainText.split(" ").length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  const title = unescapeHTML(article.title);
  const description = unescapeHTML(article.excerpt || "")
    .replace(/<[^>]+>/g, "")
    .trim();
  const url = `${SITE_URL}/news/${slug}`;
  const images = article.image ? [{ url: article.image, alt: title }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: "Mining Discovery",
      publishedTime: article.date ? new Date(article.date).toISOString() : undefined,
      authors: article.author ? [article.author] : undefined,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: article.image ? [article.image] : undefined,
    },
  };
}

export default async function ArticlePage({ params, searchParams }: ArticlePageProps) {
  const { slug } = await params;
  const { category: queryCategorySlug } = await searchParams;
  const article = await getArticleBySlug(slug);

  if (!article) return <ArticleNotFound />;

  let displayCategory = article.category;
  let activeCategorySlug = article.categorySlug;
  if (queryCategorySlug) {
    const categories = await getNewsCategories();
    const matchedCategory = categories.find((c) => c.slug === queryCategorySlug);
    if (matchedCategory) {
      displayCategory = matchedCategory.category;
      activeCategorySlug = matchedCategory.slug;
    }
  }

  const cleanTitle = unescapeHTML(article.title);
  const cleanExcerpt = unescapeHTML(article.excerpt || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const authorName = article.author || "Mining Discovery";
  const readingTime = calculateReadingTime(article.body, article.readTime);
  const canonicalUrl = `${SITE_URL}/news/${slug}`;

  const sanitizedBody = sanitizeArticleHtml(article.body);
  const processedBody = markStandaloneSubheads(
    anchorBodyTitles(injectHeadingIds(removeEmptyParagraphs(sanitizedBody)))
  );
  const storyHighlights = extractStoryHighlights(sanitizedBody, article.excerpt);

  // Only show the header standfirst when it won't repeat verbatim inside the Summary box
  const showHeaderStandfirst = cleanExcerpt.length > 0 && storyHighlights?.mode !== "summary";

  // Outline of real headings and bold subheads; only useful with 3 or more entries
  const outlineItems = extractArticleOutline(processedBody);
  const showOutline = outlineItems.length >= 3;

  const [moreArticles, allLatestNews] = await Promise.all([
    getNewsByCategory(article.categorySlug, 7),
    getNewsArticles(12),
  ]);

  let relatedArticles = moreArticles.filter((a) => a.slug !== slug);
  if (relatedArticles.length < 3) {
    const seen = new Set([slug, ...relatedArticles.map((a) => a.slug)]);
    const backfill = allLatestNews.filter((a) => !seen.has(a.slug));
    relatedArticles = [...relatedArticles, ...backfill];
  }

  const sidebarMoreStories = allLatestNews.filter((a) => a.slug !== slug).slice(0, 5);

  const recommendedArticles = allLatestNews
    .filter((a) => a.categorySlug !== article.categorySlug && a.slug !== slug)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: cleanTitle,
    image: article.image ? [article.image] : [],
    datePublished: article.date ? new Date(article.date).toISOString() : new Date().toISOString(),
    author: [
      {
        "@type": "Person",
        name: authorName,
      },
    ],
    publisher: {
      "@type": "Organization",
      name: "Mining Discovery",
      logo: {
        "@type": "ImageObject",
        url: "https://miningdiscovery.com/logo-md.webp",
      },
    },
    description: cleanExcerpt,
  };

  return (
    <main className="bg-news-paper min-h-screen">
      <JsonLd data={jsonLd} />
      <ArticleReadingProgress />

      <article id="article-reading-root">
        {/* ── Breadcrumb & Back Navigation (aligned to the exact page Container) ── */}
        <div className="border-news-rule border-b">
          <Container className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <nav
              aria-label="Breadcrumb"
              className="text-news-meta flex min-w-0 items-center gap-1.5 text-[13px]"
            >
              <Link href="/" className="hover:text-brand-navy transition-colors">
                Home
              </Link>
              <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
              <Link href="/news" className="hover:text-brand-navy transition-colors">
                News
              </Link>
              {displayCategory && (
                <>
                  <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
                  <Link
                    href={`/news?category=${activeCategorySlug}`}
                    className="text-brand-bronze hover:text-brand-navy truncate font-semibold transition-colors"
                  >
                    {displayCategory}
                  </Link>
                </>
              )}
            </nav>

            <Link
              href={queryCategorySlug ? `/news?category=${queryCategorySlug}` : "/news"}
              className="text-brand-navy hover:text-brand-bronze inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back to News
            </Link>
          </Container>
        </div>

        {/* ── Article + sidebar on the header's own grid (≈73% / 27%) ── */}
        <Container className="pt-8 pb-4 md:pt-10 xl:pt-12">
          <div className="news-split-grid">
            {/* Primary reading column (Header + Image + Highlights + Body) */}
            <div className="min-w-0">
              <ArticleHeader
                title={cleanTitle}
                slug={slug}
                canonicalUrl={canonicalUrl}
                category={displayCategory}
                categorySlug={activeCategorySlug}
                standfirst={showHeaderStandfirst ? cleanExcerpt : undefined}
                authorName={authorName}
                date={article.date}
                readingTime={readingTime}
              />

              {/* Story Highlights / Summary sit directly under the headline and byline,
                  ahead of the image. Verbatim CMS content only; omitted when absent. */}
              {storyHighlights && (
                <div className="mt-6">
                  <ArticleHighlights data={storyHighlights} />
                </div>
              )}

              {/* Featured image spans the full article column */}
              <figure className="animate-editorial-rise-delay mt-7">
                <div className="bg-news-surface border-news-rule relative aspect-[16/9] w-full overflow-hidden rounded-xs border xl:aspect-[2/1]">
                  <ArticleImage
                    src={article.image}
                    alt={cleanTitle}
                    sizes="(max-width: 1024px) 100vw, 72vw"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>
              </figure>

              {/* Reading rail (outline + share) beside a comfortable measure */}
              <div className="article-reading-grid mt-8 xl:mt-9">
                <ArticleReadingRail
                  outline={showOutline ? outlineItems : []}
                  title={cleanTitle}
                  slug={slug}
                  category={displayCategory}
                  date={article.date}
                  url={canonicalUrl}
                />

                <div className="min-w-0">
                  {/* Collapsible outline where the rail is hidden (below xl) */}
                  {showOutline && (
                    <details className="bg-news-surface border-news-rule mb-7 rounded-xs border px-5 py-4 xl:hidden">
                      <summary className="text-brand-navy cursor-pointer text-xs font-bold tracking-widest uppercase">
                        In This Story ({outlineItems.length} sections)
                      </summary>
                      <div className="mt-3">
                        <ArticleTocNav items={outlineItems} />
                      </div>
                    </details>
                  )}

                  <div>
                    {article.body ? (
                      <div
                        className="editorial-prose max-w-none overflow-hidden"
                        dangerouslySetInnerHTML={{ __html: processedBody }}
                      />
                    ) : (
                      <p className="text-news-meta italic">No article body available.</p>
                    )}
                  </div>

                  {/* Article Footer Share & Back Link */}
                  <footer className="border-news-rule-strong mt-12 border-t pt-7">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <Link
                        href={queryCategorySlug ? `/news?category=${queryCategorySlug}` : "/news"}
                        className="text-brand-navy hover:text-brand-bronze inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase transition-colors"
                      >
                        <ArrowLeft className="size-3.5" />
                        Back to {queryCategorySlug ? displayCategory : "All News"}
                      </Link>

                      <ArticleShareBar
                        title={cleanTitle}
                        slug={slug}
                        category={displayCategory}
                        date={article.date}
                        url={canonicalUrl}
                        orientation="compact"
                      />
                    </div>
                  </footer>
                </div>
              </div>
            </div>

            <ArticleSidebar
              latestArticles={sidebarMoreStories}
              recommendedArticles={recommendedArticles}
            />
          </div>
        </Container>
      </article>

      {/* ── Related Stories Editorial Grid ── */}
      <ArticleRelatedGrid articles={relatedArticles} categorySlug={activeCategorySlug} />
    </main>
  );
}
