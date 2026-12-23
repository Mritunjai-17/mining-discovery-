import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import PageHero from "@/components/ui/PageHero";
import CategoryTabBar from "@/components/ui/CategoryTabBar";
import { getNewsArticlesPaginated, getNewsArticles, getNewsCategories } from "@/services/api/news";
import { getProjects } from "@/services/api/projects";
import { getAdvertisements } from "@/services/api/advertisements";
import AnimatedAdBanner from "@/components/features/AnimatedAdBanner";
import InfiniteFeed from "@/components/features/InfiniteFeed";
import type { NewsArticle } from "@/services/api/news";
import type { Project } from "@/services/api/projects";

export const metadata: Metadata = {
  title: "News",
  description: "Browse news by category on Mining Discovery.",
};

function MoreNewsItem({ article }: { article: NewsArticle }) {
  return (
    <article className="group border-b border-gray-200 py-4 last:border-b-0">
      <span className="text-xs text-gray-600">{article.date}</span>
      <Link href={`/news/${article.slug}`}>
        <h4 className="text-navy group-hover:text-coral mt-1 text-sm leading-snug font-bold capitalize transition-colors">
          {article.title}
        </h4>
      </Link>
      {article.excerpt && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">{article.excerpt}</p>
      )}
    </article>
  );
}

function ProjectItem({ project }: { project: Project }) {
  return (
    <div className="group flex items-start gap-3 border-b border-gray-200 py-4 last:border-b-0">
      {project.image && (
        <div className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-gray-100">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            sizes="56px"
          />
        </div>
      )}
      <div className="min-w-0">
        <h4 className="text-navy group-hover:text-coral text-sm leading-snug font-bold capitalize transition-colors">
          {project.title}
        </h4>
        {project.description && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
            {project.description.replace(/<[^>]*>/g, "")}
          </p>
        )}
      </div>
    </div>
  );
}

interface CategoriesPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function NewsPage({ searchParams }: CategoriesPageProps) {
  const { category: categorySlug } = await searchParams;

  const [categories, latestNews, firstPage, projects, ads] = await Promise.all([
    getNewsCategories(),
    getNewsArticles(8),
    getNewsArticlesPaginated(1, 10, categorySlug),
    getProjects(5),
    getAdvertisements(25),
  ]);

  const activeCategory = categorySlug ? categories.find((c) => c.slug === categorySlug) : null;

  const pageTitle = activeCategory?.category ?? "All News";
  const verticalAds = ads.filter((ad) => ad.verticalBanner);

  return (
    <main className="bg-background min-h-screen">
      {/* ── Hero ── */}
      <PageHero        title="Mining Discovery News"      />

      {/* ── Category Filter Tabs ── */}
      <CategoryTabBar
        categories={categories}
        activeSlug={categorySlug}
        basePath="/news"
      />

      <Container className="py-10">

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
          <div>
            <SectionTitle title={pageTitle} as="h1" />
            <InfiniteFeed
              type="article"
              initialItems={firstPage.articles}
              initialTotal={firstPage.total}
              initialPageCount={firstPage.pageCount}
              categorySlug={categorySlug}
              categoryName={categorySlug ? pageTitle : undefined}
            />
          </div>

          <aside className="animate-fade-slide-in space-y-8 border-gray-200 lg:self-start lg:border-l lg:pl-8">
            <div className="sticky top-[220px] space-y-8">
              <div>
                <SectionTitle title="More News" />
                {latestNews.map((article) => (
                  <MoreNewsItem key={article.id} article={article} />
                ))}
              </div>

              {projects.length > 0 && (
                <div>
                  <SectionTitle title="Projects" />
                  {projects.map((project) => (
                    <ProjectItem key={project.id} project={project} />
                  ))}
                </div>
              )}

              {verticalAds.length > 0 && (
                <div className="relative mt-12 w-full">
                  <AnimatedAdBanner
                    ads={verticalAds}
                    imageClassName="object-contain"
                    sizes="(max-width: 1024px) 100vw, 22rem"
                    fitToImage
                    fallbackAspectRatio="9 / 16"
                  />
                </div>
              )}
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
