import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, BookOpen, ExternalLink } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import PageHero from "@/components/ui/PageHero";
import DigitalBookshelf from "@/components/features/DigitalBookshelf";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { getMagazines } from "@/services/api/magazines";
import type { Magazine } from "@/services/api/magazines";

export const metadata: Metadata = {
  title: "Magazine",
  description: "Browse the latest Mining Discovery magazine editions.",
};

// ─── Latest edition: single large featured 3-D book ──────────────────────────
function FeaturedBook({ magazine }: { magazine: Magazine }) {
  const ctaLabel = magazine.buttonText || "Read Latest Edition";

  return (
    <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:gap-16">
      <style>{`
        .featured-book-inner {
          box-shadow: 4px 8px 16px rgba(0,0,0,.25);
        }
        @media (hover: hover) and (pointer: fine) {
          .featured-book-link { perspective: 900px; }
          .featured-book-inner {
            /* box-shadow, not filter:drop-shadow — a filter makes this a
               permanent WebKit filter root (expensive on iPad/Safari) */
            transition: transform .35s cubic-bezier(.34,1.56,.64,1), box-shadow .35s ease;
            transform: rotateY(-12deg);
            box-shadow: 8px 16px 24px rgba(0,0,0,0.45);
          }
        }
      `}</style>
      {/* ── 3-D book ── */}
      <Link
        href={`/magazine/${magazine.documentId}`}
        className="group shrink-0 featured-book-link"
        aria-label={`Read ${magazine.title}`}
      >
        <div
          className="relative featured-book-inner"
          style={{
            width: "clamp(180px, 22vw, 260px)",
          }}
        >
          {/* Spine */}
          <div
            className="absolute inset-y-0 left-[-22px] w-[22px] rounded-l-sm"
            style={{
              background:
                "linear-gradient(90deg,#3a2a12 0%,#6b4e20 40%,#8b6830 60%,#5a3e18 100%)",
              boxShadow: "-2px 0 8px rgba(0,0,0,.45) inset",
            }}
          />

          {/* Cover */}
          <div
            className="relative overflow-hidden rounded-r-sm"
            style={{ aspectRatio: "2/3", background: "#1a2a4a" }}
          >
            {magazine.coverImage ? (
              <OptimizedImage
                src={magazine.coverImage}
                alt={magazine.title}
                className="object-cover"
                sizes="(max-width: 1024px) 60vw, 260px"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <BookOpen className="size-16 text-brand-gold" />
              </div>
            )}

            {/* Hover overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy/85 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <BookOpen className="size-8 text-brand-gold" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-white">
                Read Now
              </span>
            </div>

            {/* Sheen */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-[linear-gradient(to_right,#ffffff33,#ffffff00)]" />
          </div>

          {/* Page stack */}
          <div
            className="absolute inset-y-[1px] right-[-8px] w-[8px] rounded-r-sm"
            style={{
              background:
                "linear-gradient(90deg,#f0ebe0 0%,#e8e0d0 50%,#ddd5c0 100%)",
              boxShadow: "3px 0 6px rgba(0,0,0,.22)",
            }}
          />
        </div>
      </Link>

      {/* ── Text info ── */}
      <div className="flex flex-col justify-center">
        <span className="bg-coral inline-block self-start rounded px-3 py-1 text-xs font-extrabold tracking-widest text-navy uppercase">
          Latest Edition
        </span>

        <h2 className="text-navy mt-4 text-3xl leading-tight font-extrabold lg:text-4xl">
          {magazine.title}
        </h2>

        {magazine.publishDate && (
          <span className="mt-3 flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="size-4" />
            {magazine.publishDate}
          </span>
        )}

        {magazine.description && (
          <p className="mt-4 line-clamp-4 max-w-xl text-base leading-relaxed text-gray-600">
            {magazine.description}
          </p>
        )}

        {magazine.features && (
          <p className="mt-2 line-clamp-2 text-sm text-gray-500 italic">{magazine.features}</p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/magazine/${magazine.documentId}`}
            className="bg-navy hover:bg-brand-bronze inline-flex items-center gap-2 px-6 py-3 text-sm font-bold tracking-wider text-white uppercase transition-colors"
          >
            {ctaLabel}
            <ExternalLink className="size-4" />
          </Link>
          {magazine.pdfUrl && (
            <a
              href={magazine.pdfUrl}
              download
              className="border-navy text-navy hover:border-coral hover:text-coral inline-flex items-center gap-2 border px-6 py-3 text-sm font-bold tracking-wider uppercase transition-colors"
            >
              Download PDF
              <ExternalLink className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function MagazinePage() {
  const magazines = await getMagazines(40);
  const [latest] = magazines;

  return (
    <main className="bg-background min-h-screen">
      <PageHero title="Magazine" />

      <section className="py-12">
        <Container>
          {magazines.length === 0 ? (
            <div className="py-24 text-center">
              <BookOpen className="mx-auto size-16 text-gray-300" />
              <p className="mt-4 text-sm text-gray-600">No magazine editions published yet.</p>
            </div>
          ) : (
            <>
              {/* ── Latest Edition — featured 3-D book ── */}
              <SectionTitle title="Latest Edition" />
              <div className="mt-8">
                <FeaturedBook magazine={latest} />
              </div>

              {/* ── All Editions — carousel bookshelf ── */}
              {magazines.length > 1 && (
                <div className="mt-16">
                  <SectionTitle title="Previous Editions" />
                  <div>
                    <DigitalBookshelf magazines={magazines.slice(1)} mode="carousel" />
                  </div>
                </div>
              )}
            </>
          )}
        </Container>
      </section>
    </main>
  );
}
