import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import Container from "@/components/ui/Container";
import { getOurArticleByDocumentId } from "@/services/api/our-articles";
import MagazineReaderClient from "@/app/magazine/[slug]/MagazineReaderClient";
import type { MagazineReaderProps } from "@/app/magazine/[slug]/MagazineReaderClient";
import JsonLd from "@/components/ui/JsonLd";

interface ReaderProps {
  params: Promise<{ documentId: string }>;
}

export async function generateMetadata({ params }: ReaderProps): Promise<Metadata> {
  const { documentId } = await params;
  const article = await getOurArticleByDocumentId(documentId);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.excerpt ?? undefined,
  };
}

export default async function ArticleReaderPage({ params }: ReaderProps) {
  const { documentId } = await params;
  const article = await getOurArticleByDocumentId(documentId);

  if (!article) {
    return (
      <main className="bg-background min-h-screen py-16">
        <Container>
          <div className="text-center">
            <BookOpen className="mx-auto size-16 text-gray-300" />
            <h1 className="text-navy mt-4 text-2xl font-bold">Article Not Found</h1>
            <p className="mt-2 text-sm text-gray-600">
              This article doesn&apos;t exist or has been removed.
            </p>
            <Link
              href="/article"
              className="text-coral mt-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to Articles
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const dummyMagazine: MagazineReaderProps = {
    pdfUrl: article.pdfUrl,
    buttonLink: null,
    buttonText: null,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.date ? new Date(article.date).toISOString() : new Date().toISOString(),
    publisher: {
      "@type": "Organization",
      name: "Mining Discovery",
      logo: {
        "@type": "ImageObject",
        url: "https://miningdiscovery.com/logo-md.webp",
      },
    },
    description: article.excerpt || "",
    image: article.image ? [article.image] : [],
  };

  return (
    <main className="bg-background min-h-screen">
      <JsonLd data={jsonLd} />
      <Container className="py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/article"
            className="hover:text-coral inline-flex items-center gap-2 text-sm text-gray-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Articles
          </Link>
          <p className="text-xs text-gray-600">
            {article.date && `Published ${article.date}`}
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <MagazineReaderClient magazine={dummyMagazine} />
        </div>
      </Container>
    </main>
  );
}
