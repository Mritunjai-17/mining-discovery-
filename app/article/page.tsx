import type { Metadata } from "next";
import { FileText } from "lucide-react";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import SectionTitle from "@/components/ui/SectionTitle";
import { getOurArticlesPaginated } from "@/services/api/our-articles";
import Bookshelf from "@/components/features/Bookshelf";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Browse Mining Discovery's articles — explore by category and stay up to date with the mining industry.",
};

export default async function ArticlePage() {
  const { articles, total, pageCount } = await getOurArticlesPaginated(1, 12);

  return (
    <main className="bg-background">
      {/* ── Hero ── */}
      <PageHero title="Mining Discovery Articles" />

      {/* ── Bookshelf ── */}
      <section className="py-14">
        <Container>
          <SectionTitle title="All Articles" />

          {articles.length === 0 ? (
            <div className="mt-12 flex flex-col items-center gap-3 py-20 text-center">
              <FileText className="size-12 text-gray-300" />
              <p className="text-sm font-semibold text-gray-600">
                No articles found.
              </p>
            </div>
          ) : (
            <div className="mt-8">
              <Bookshelf
                type="ourArticle"
                initialItems={articles}
                initialTotal={total}
                initialPageCount={pageCount}
              />
            </div>
          )}
        </Container>
      </section>
    </main>
  );
}