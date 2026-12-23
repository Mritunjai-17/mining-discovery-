import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import Container from "@/components/ui/Container";
import { getCompanyProfileByDocumentId } from "@/services/api/company-profiles";
import MagazineReaderClient from "@/app/magazine/[slug]/MagazineReaderClient";
import type { MagazineReaderProps } from "@/app/magazine/[slug]/MagazineReaderClient";

interface ReaderProps {
  params: Promise<{ documentId: string }>;
}

export async function generateMetadata({ params }: ReaderProps): Promise<Metadata> {
  const { documentId } = await params;
  const profile = await getCompanyProfileByDocumentId(documentId);
  if (!profile) return { title: "Company Profile Not Found" };
  return {
    title: profile.title,
    description: profile.bio ?? undefined,
  };
}

import JsonLd from "@/components/ui/JsonLd";

export default async function CompanyProfileReaderPage({ params }: ReaderProps) {
  const { documentId } = await params;
  const profile = await getCompanyProfileByDocumentId(documentId);

  if (!profile) {
    return (
      <main className="bg-background min-h-screen py-16">
        <Container>
          <div className="text-center">
            <Building2 className="mx-auto size-16 text-gray-300" />
            <h1 className="text-navy mt-4 text-2xl font-bold">Profile Not Found</h1>
            <p className="mt-2 text-sm text-gray-600">
              This company profile doesn&apos;t exist or has been removed.
            </p>
            <Link
              href="/company-profiles"
              className="text-coral mt-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to Profiles
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const dummyMagazine: MagazineReaderProps = {
    pdfUrl: profile.pdfUrl,
    buttonLink: null,
    buttonText: null,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Organization",
      name: profile.title,
      description: profile.bio || "",
      image: profile.coverImage ? [profile.coverImage] : [],
    },
  };

  return (
    <main className="bg-background min-h-screen">
      <JsonLd data={jsonLd} />
      <Container className="py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/company-profiles"
            className="hover:text-coral inline-flex items-center gap-2 text-sm text-gray-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Profiles
          </Link>
        </div>


        <div className="mt-8 flex justify-center">
          <MagazineReaderClient magazine={dummyMagazine} />
        </div>
      </Container>
    </main>
  );
}
