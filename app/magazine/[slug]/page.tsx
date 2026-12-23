import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import Container from "@/components/ui/Container";
import { getMagazineByDocumentId } from "@/services/api/magazines";
import MagazineReaderClient from "./MagazineReaderClient";

interface MagazineReaderProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: MagazineReaderProps): Promise<Metadata> {
  const { slug } = await params;
  const magazine = await getMagazineByDocumentId(slug);
  if (!magazine) return { title: "Magazine Not Found" };
  return {
    title: magazine.title,
    description: magazine.description ?? undefined,
  };
}

import JsonLd from "@/components/ui/JsonLd";

export default async function MagazineReaderPage({ params }: MagazineReaderProps) {
  const { slug } = await params;
  const magazine = await getMagazineByDocumentId(slug);

  if (!magazine) {
    return (
      <main className="bg-background min-h-screen py-16">
        <Container>
          <div className="text-center">
            <BookOpen className="mx-auto size-16 text-gray-300" />
            <h1 className="text-navy mt-4 text-2xl font-bold">Edition Not Found</h1>
            <p className="mt-2 text-sm text-gray-600">
              This magazine edition doesn&apos;t exist or has been removed.
            </p>
            <Link
              href="/magazine"
              className="text-coral mt-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to Magazine
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PublicationIssue",
    name: magazine.title,
    datePublished: magazine.publishDate ? new Date(magazine.publishDate).toISOString() : new Date().toISOString(),
    publisher: {
      "@type": "Organization",
      name: "Mining Discovery",
      logo: {
        "@type": "ImageObject",
        url: "https://miningdiscovery.com/logo-md.webp",
      },
    },
    description: magazine.description || "",
    image: magazine.coverImage ? [magazine.coverImage] : [],
  };

  return (
    <main className="bg-background">
      <JsonLd data={jsonLd} />
      <Container className="py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/magazine"
            className="hover:text-coral inline-flex items-center gap-2 text-sm text-gray-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Magazine
          </Link>
          <p className="text-xs text-gray-600">
            {magazine.publishDate && `Published ${magazine.publishDate}`}
          </p>
        </div>


        <div className="w-full">
          <MagazineReaderClient magazine={magazine} />
        </div>
      </Container>
    </main>
  );
}
