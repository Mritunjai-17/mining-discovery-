import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar } from "lucide-react";
import Container from "@/components/ui/Container";
import RecommendedReading from "@/components/features/RecommendedReading";
import NewsletterCard from "@/components/ui/NewsletterCard";
import ArticleLeftSidebar, { ArticleShareSubscribe } from "@/components/features/ArticleLeftSidebar";
import { getArticleBySlug, getNewsArticles, getNewsByCategory, getNewsCategories } from "@/services/api/news";
import SectionTitle from "@/components/ui/SectionTitle";
import { extractTOCFromHTML, injectHeadingIds, unescapeHTML } from "@/lib/toc";
import { sanitizeArticleHtml } from "@/lib/sanitizeArticleHtml";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}

const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.miningdiscovery.com";

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  const title = unescapeHTML(article.title);
  const description = unescapeHTML(article.excerpt || "").replace(/<[^>]+>/g, "").trim();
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

import JsonLd from "@/components/ui/JsonLd";

export default async function ArticlePage({ params, searchParams }: ArticlePageProps) {
  const { slug } = await params;
  const { category: queryCategorySlug } = await searchParams;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return (
      <main className="py-16">
        <Container>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-navy">Article Not Found</h1>
            <p className="mt-4 text-gray-600">
              The article you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 text-coral hover:underline"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  let displayCategory = article.category;
  if (queryCategorySlug) {
    const categories = await getNewsCategories();
    const matchedCategory = categories.find((c) => c.slug === queryCategorySlug);
    if (matchedCategory) {
      displayCategory = matchedCategory.category;
    }
  }

  const sanitizedBody = sanitizeArticleHtml(article.body);
  const tocItems = extractTOCFromHTML(sanitizedBody);
  const processedBody = injectHeadingIds(sanitizedBody);

  const moreArticles = await getNewsByCategory(article.categorySlug, 6);
  let filteredArticles = moreArticles.filter((a) => a.slug !== slug);

  if (filteredArticles.length === 0) {
    const fallbackArticles = await getNewsArticles(5);
    filteredArticles = fallbackArticles.filter((a) => a.slug !== slug);
  }

  const allLatestNews = await getNewsArticles(15);
  const recommendedArticles = allLatestNews
    .filter((a) => a.categorySlug !== article.categorySlug && a.slug !== slug)
    .slice(0, 5);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: unescapeHTML(article.title),
    image: article.image ? [article.image] : [],
    datePublished: article.date ? new Date(article.date).toISOString() : new Date().toISOString(),
    author: [
      {
        "@type": "Person",
        name: article.author || "Mining Discovery",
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
    description: unescapeHTML(article.excerpt || ""),
  };

  return (
    <main className="bg-background py-8">
      <JsonLd data={jsonLd} />
      <Container>
        <Link
          href={queryCategorySlug ? `/news?category=${queryCategorySlug}` : "/news"}
          className="inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-coral"
        >
          <ArrowLeft size={16} />
          Back to News
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">

          {/* ── Main content area ── */}
          <div className="lg:col-span-9">

            {/* ── 1. Hero Section ── */}
            <div className="flex flex-col gap-5">
              {displayCategory && (
                <span className="inline-block self-start rounded-sm bg-coral px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
                  {displayCategory}
                </span>
              )}

              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05]">
                {unescapeHTML(article.title)}
              </h1>

              {article.image && (
                <figure className="overflow-hidden rounded bg-gray-50 shadow-[0_20px_40px_rgba(0,0,0,0.06)]">
                  <div className="relative aspect-video w-full">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className="object-cover"
                      priority
                      sizes="(max-width: 1024px) 100vw, 900px"
                    />
                  </div>
                </figure>
              )}
            </div>

            {/* ── 2. Below Hero: Left sidebar + Article body ── */}
            <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:gap-10 lg:pt-6">

              {/* Left sidebar — desktop only */}
              <aside className="hidden w-56 shrink-0 border-r border-gray-100 pr-6 lg:block">
                <ArticleLeftSidebar
                  author={article.author || "Mining Discovery"}
                  date={article.date}
                  tocItems={tocItems}
                />
              </aside>

              {/* Article body */}
              <div className="min-w-0 flex-1">

                {/* Mobile: date + read time */}
                <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-600 lg:hidden">
                  {article.date && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="size-4" />
                      {article.date}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-4" />
                    {article.readTime} read
                  </span>
                </div>

                <div className="mb-8 lg:hidden">
                  <ArticleShareSubscribe variant="mobile" />
                </div>

                {article.excerpt && unescapeHTML(article.excerpt).replace(/<[^>]+>/g, "").trim().length > 0 && (
                  <p className="mb-8 border-l-4 border-coral pl-4 text-base font-medium leading-relaxed text-gray-600 md:text-lg break-words whitespace-normal overflow-hidden">
                    {unescapeHTML(article.excerpt)}
                  </p>
                )}

                {article.body ? (
                  <div
                    className="prose prose-lg relative isolate max-w-none overflow-hidden prose-headings:font-extrabold prose-headings:text-navy prose-a:text-coral prose-a:no-underline prose-blockquote:border-coral prose-blockquote:text-gray-600 prose-img:rounded-lg hover:prose-a:underline [&_*]:max-w-full [&_img]:h-auto [&_table]:w-full [&_table]:table-fixed"
                    dangerouslySetInnerHTML={{ __html: processedBody }}
                  />
                ) : (
                  <p className="italic text-gray-600">No article body available.</p>
                )}

                <footer className="mt-12 border-t border-gray-200 pt-8">
                  <Link
                    href={queryCategorySlug ? `/news?category=${queryCategorySlug}` : "/news"}
                    className="inline-flex items-center gap-2 text-sm font-medium text-coral transition-colors hover:opacity-75"
                  >
                    <ArrowLeft size={16} />
                    Back to News
                  </Link>
                </footer>
              </div>
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <aside className="lg:col-span-3">
            <div className="sticky top-[150px] space-y-8">
              <div>
                <SectionTitle title="More Stories" />
                {filteredArticles
                  .slice(0, 4)
                  .map((a) => (
                    <article key={a.id} className="group border-b border-gray-200 py-4 last:border-b-0">
                      <span className="text-xs text-gray-600">{a.date}</span>
                      <Link href={`/news/${a.slug}`}>
                        <h4 className="mt-1 text-sm font-bold capitalize leading-snug text-navy transition-colors group-hover:text-coral">
                          {a.title}
                        </h4>
                      </Link>
                    </article>
                  ))}
              </div>
              {recommendedArticles.length > 0 && (
                <RecommendedReading articles={recommendedArticles} />
              )}
              <NewsletterCard />
            </div>
          </aside>

        </div>
      </Container>
    </main>
  );
}
