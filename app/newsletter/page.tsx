import type { Metadata } from "next";
import { FileText } from "lucide-react";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import CategoryTabBar from "@/components/ui/CategoryTabBar";
import SectionTitle from "@/components/ui/SectionTitle";
import { getNewsCategories } from "@/services/api/news";
import { getPostNewslettersPaginated } from "@/services/api/newsletters";
import Bookshelf from "@/components/features/Bookshelf";

export const metadata: Metadata = {
  title: "Newsletter",
  description:
    "Browse Mining Discovery's newsletter archive — explore issues by category and stay up to date with the mining industry.",
};

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function NewsletterPage({ searchParams }: PageProps) {
  const { category: activeSlug } = await searchParams;

  const [categories, { newsletters, total, pageCount }] = await Promise.all([
    getNewsCategories(),
    getPostNewslettersPaginated(1, 12, activeSlug),
  ]);

  const heading = activeSlug
    ? (categories.find((c) => c.slug === activeSlug)?.category ?? "Newsletter")
    : "All Issues";

  return (
    <main className="bg-background">
      {/* ── Hero ── */}
      <PageHero title="Mining Discovery Newsletter" />

      {/* ── Category Filter Tabs ── */}
      <CategoryTabBar
        categories={categories}
        activeSlug={activeSlug}
        basePath="/newsletter"
      />

      {/* ── Bookshelf ── */}
      <section className="py-14">
        <Container>
          <SectionTitle title={heading} />

          {newsletters.length === 0 ? (
            <div className="mt-12 flex flex-col items-center gap-3 py-20 text-center">
              <FileText className="size-12 text-gray-300" />
              <p className="text-sm font-semibold text-gray-600">
                No newsletters found{activeSlug ? " for this category" : ""}.
              </p>
            </div>
          ) : (
            <div className="mt-8">
              <Bookshelf
                type="newsletter"
                initialItems={newsletters}
                initialTotal={total}
                initialPageCount={pageCount}
                categorySlug={activeSlug}
              />
            </div>
          )}
        </Container>
      </section>
    </main>
  );
}
