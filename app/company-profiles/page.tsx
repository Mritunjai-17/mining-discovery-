import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import PageHero from "@/components/ui/PageHero";
import { getCompanyProfilesPaginated } from "@/services/api/company-profiles";
import InfiniteFeed from "@/components/features/InfiniteFeed";

export const metadata: Metadata = {
  title: "Company Profiles",
  description:
    "Explore in-depth profiles of the world's leading mining companies — their projects, strategy, and vision for the future of the industry.",
};

export default async function CompanyProfilesPage() {
  const { profiles, total, pageCount } = await getCompanyProfilesPaginated(1, 12);

  return (
    <main className="bg-background">
      {/* ── Hero ── */}
      <PageHero        title="Company Profiles"      />

      {/* ── Grid ── */}
      <section className="py-14">
        <Container>
          <SectionTitle title="Featured Companies" />

          {profiles.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-24 text-center">
              <Building2 className="size-12 text-gray-300" />
              <p className="text-sm text-gray-600">No company profiles found.</p>
            </div>
          ) : (
            <InfiniteFeed
              type="company"
              initialItems={profiles}
              initialTotal={total}
              initialPageCount={pageCount}
            />
          )}
        </Container>
      </section>
    </main>
  );
}
