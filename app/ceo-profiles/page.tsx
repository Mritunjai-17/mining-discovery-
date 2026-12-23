import type { Metadata } from "next";
import { User } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import PageHero from "@/components/ui/PageHero";
import InfiniteFeed from "@/components/features/InfiniteFeed";
import { getCeoProfilesPaginated } from "@/services/api/ceo-profiles";

export const metadata: Metadata = {
  title: "CEO Profiles",
  description:
    "Meet the leaders driving the global mining industry — executive profiles of CEOs and directors across the world's foremost mining companies.",
};

export default async function CeoProfilesPage() {
  const { profiles, total, pageCount } = await getCeoProfilesPaginated(1, 12);

  return (
    <main className="bg-background">
      {/* ── Hero ── */}
      <PageHero        title="CEO Profiles"      />

      {/* ── Grid ── */}
      <section className="py-14">
        <Container>
          <SectionTitle title="Executive Profiles" />

          {profiles.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-24 text-center">
              <User className="size-12 text-gray-300" />
              <p className="text-sm text-gray-600">No CEO profiles found.</p>
            </div>
          ) : (
            <InfiniteFeed
              type="ceo"
              initialItems={profiles}
              initialTotal={total}
              initialPageCount={pageCount}
              gridClassName="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-8"
            />
          )}
        </Container>
      </section>
    </main>
  );
}
