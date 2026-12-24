import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/features/news/NewsContainer";
import ArticleSearch from "@/components/features/ArticleSearch";
import NewsCategoryTabs from "@/components/features/news/NewsCategoryTabs";
import NewsFeaturedHero from "@/components/features/news/NewsFeaturedHero";
import NewsEditorialFeed from "@/components/features/news/NewsEditorialFeed";
import NewsEditorialSidebar from "@/components/features/news/NewsEditorialSidebar";
import {
  getNewsArticlesPaginated,
  getNewsArticles,
  getNewsByCategory,
  getNewsCategories,
} from "@/services/api/news";
import { getProjects } from "@/services/api/projects";
import { getAdvertisements } from "@/services/api/advertisements";

export const metadata: Metadata = {
  title: "Mining News",
  description:
    "Global mining, metals, exploration, corporate finance, and commodities news from Mining Discovery.",
};

interface NewsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { category: categorySlug } = await searchParams;

  const [categories, latestNews, firstPage, trendingNews, corporateNews, projects, ads] =
    await Promise.all([
      getNewsCategories(),
      getNewsArticles(12),
      getNewsArticlesPaginated(1, 10, categorySlug),
      getNewsByCategory("popular-this-week", 5),
      getNewsByCategory("corporate-news", 6),
      getProjects(4),
      getAdvertisements(25),
    ]);

  const activeCategory = categorySlug ? categories.find((c) => c.slug === categorySlug) : null;
  const pageTitle = activeCategory?.category ?? "Mining News";
  const verticalAds = ads.filter((ad) => ad.verticalBanner);

  // Split top articles into full-width featured lead (when >= 2 stories exist)
  // and remaining stories into the Latest News feed in original query order.
  const hasHero = firstPage.articles.length >= 2;
  const heroArticles = hasHero ? firstPage.articles.slice(0, 4) : [];
  const feedArticles = hasHero ? firstPage.articles.slice(4) : firstPage.articles;

  const heroIds = new Set(heroArticles.map((a) => a.id));

  // Avoid repeating stories that are already prominently featured in Top Stories
  const sidebarTrending = trendingNews.filter((a) => !heroIds.has(a.id)).slice(0, 5);
  const sidebarCorporate =
    categorySlug === "corporate-news"
      ? []
      : corporateNews.filter((a) => !heroIds.has(a.id)).slice(0, 4);
  const sidebarLatest = latestNews.filter((a) => !heroIds.has(a.id)).slice(0, 5);

  const editionDate = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="bg-news-paper min-h-screen">
      {/* ── Editorial Masthead Header ── */}
      <header className="border-news-rule bg-news-paper border-b">
        <Container className="py-7 md:py-9">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="bg-brand-gold inline-block h-0.5 w-8" aria-hidden="true" />
                <span className="text-brand-bronze text-xs font-bold tracking-widest uppercase sm:text-[13px]">
                  {activeCategory ? "Section Desk" : "Global Markets & Exploration"}
                </span>
              </div>

              <h1 className="font-editorial text-brand-navy mt-2.5 text-[1.875rem] leading-[1.1] font-semibold tracking-tight sm:text-4xl xl:text-[2.5rem]">
                {pageTitle}
              </h1>

              <p className="text-news-muted mt-2.5 max-w-xl text-sm leading-relaxed sm:text-base">
                {activeCategory
                  ? `Dispatches, company releases, and market analysis across ${activeCategory.category}.`
                  : "Authoritative reporting on precious metals, copper, critical minerals, M&A, and global mining equities."}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="text-news-meta text-xs font-medium tracking-wider uppercase">
                {editionDate}
              </p>
              {/* Global Header already renders search at sm+, so show inline search only on narrow mobile */}
              <div className="w-full sm:hidden">
                <ArticleSearch />
              </div>
              {activeCategory && (
                <Link
                  href="/news"
                  className="text-brand-navy hover:text-brand-bronze text-xs font-semibold tracking-wider uppercase underline underline-offset-4 transition-colors"
                >
                  All News
                </Link>
              )}
            </div>
          </div>
        </Container>
      </header>

      {/* ── Sticky Horizontal Category Navigation ── */}
      <NewsCategoryTabs
        categories={categories}
        activeSlug={categorySlug}
        basePath="/news"
        allLabel="All News"
      />

      {/* ── Unified Editorial Content Grid ── */}
      <Container className="py-8 md:py-10">
        {hasHero && <NewsFeaturedHero articles={heroArticles} activeCategorySlug={categorySlug} />}

        <div className={`news-split-grid ${hasHero ? "mt-10" : ""}`}>
          {/* Main Latest News feed */}
          <section
            aria-label={activeCategory ? `${activeCategory.category} latest` : "Latest news"}
            className="min-w-0"
          >
            <NewsEditorialFeed
              initialArticles={feedArticles}
              initialTotal={firstPage.total}
              initialPageCount={firstPage.pageCount}
              categorySlug={categorySlug}
              categoryName={activeCategory?.category}
              totalLabel={activeCategory ? `Latest ${activeCategory.category}` : "Latest News"}
              hasHeroItems={hasHero}
            />
          </section>

          {/* Supporting Editorial Sidebar */}
          <NewsEditorialSidebar
            trendingArticles={sidebarTrending}
            latestArticles={sidebarLatest}
            corporateArticles={sidebarCorporate}
            categories={categories}
            activeCategorySlug={categorySlug}
            projects={projects}
            verticalAds={verticalAds}
          />
        </div>
      </Container>
    </main>
  );
}
