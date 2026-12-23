import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import Container from "@/components/ui/Container";
import { getNewsletterByDocumentId } from "@/services/api/newsletters";
import MagazineReaderClient from "@/app/magazine/[slug]/MagazineReaderClient";
import type { MagazineReaderProps } from "@/app/magazine/[slug]/MagazineReaderClient";

interface ReaderProps {
  params: Promise<{ documentId: string }>;
}

export async function generateMetadata({ params }: ReaderProps): Promise<Metadata> {
  const { documentId } = await params;
  const newsletter = await getNewsletterByDocumentId(documentId);
  if (!newsletter) return { title: "Newsletter Not Found" };
  return {
    title: newsletter.title,
    description: newsletter.description ?? undefined,
  };
}

import JsonLd from "@/components/ui/JsonLd";

export default async function NewsletterReaderPage({ params }: ReaderProps) {
  const { documentId } = await params;
  const newsletter = await getNewsletterByDocumentId(documentId);

  if (!newsletter) {
    return (
      <main className="bg-background min-h-screen py-16">
        <Container>
          <div className="text-center">
            <BookOpen className="mx-auto size-16 text-gray-300" />
            <h1 className="text-navy mt-4 text-2xl font-bold">Newsletter Not Found</h1>
            <p className="mt-2 text-sm text-gray-600">
              This newsletter doesn&apos;t exist or has been removed.
            </p>
            <Link
              href="/newsletter"
              className="text-coral mt-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to Newsletters
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const dummyMagazine: MagazineReaderProps = {
    pdfUrl: newsletter.pdfUrl,
    buttonLink: null,
    buttonText: null,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PublicationIssue",
    name: newsletter.title,
    datePublished: newsletter.date ? new Date(newsletter.date).toISOString() : new Date().toISOString(),
    publisher: {
      "@type": "Organization",
      name: "Mining Discovery",
      logo: {
        "@type": "ImageObject",
        url: "https://miningdiscovery.com/logo-md.webp",
      },
    },
    description: newsletter.description || "",
    image: newsletter.coverImage ? [newsletter.coverImage] : [],
  };

  return (
    <main className="bg-background min-h-screen">
      <JsonLd data={jsonLd} />
      <Container className="py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/newsletter"
            className="hover:text-coral inline-flex items-center gap-2 text-sm text-gray-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Newsletters
          </Link>
          <p className="text-xs text-gray-600">
            {newsletter.date && `Published ${newsletter.date}`}
          </p>
        </div>


        <div className="mt-8 flex justify-center">
          <MagazineReaderClient magazine={dummyMagazine} />
        </div>
      </Container>
    </main>
  );
}
