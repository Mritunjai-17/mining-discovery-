"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, FileText, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { RefObject } from "react";

// ─── Public types ─────────────────────────────────────────────────────────────

export interface BookshelfItem {
  id: number;
  documentId: string;
  title: string;
  coverImage?: string | null;
  /** Date string containing a 4-digit year, e.g. "24 April 2025" */
  date?: string;
  /** Optional badge shown in the hover overlay (e.g. newsletter category) */
  badge?: string | null;
  /** Full href for the book link */
  href: string;
}

export type BookshelfVariant = "magazine" | "newsletter";
/** grid = flat list, carousel = flat pages of N books, grouped = timeline shelf */
export type BookshelfMode = "grid" | "carousel" | "grouped";
export type GroupBy = "year" | "month";

export interface BookshelfBaseProps {
  items: BookshelfItem[];
  variant?: BookshelfVariant;
  mode?: BookshelfMode;
  groupBy?: GroupBy;
  /** How many books per carousel page (default 4) */
  pageSize?: number;
  emptyMessage?: string;
  /** Optional total count label above the shelf */
  totalCount?: number;
  countLabel?: string;
  /** Infinite-scroll wiring (grouped mode only) */
  sentinelRef?: RefObject<HTMLDivElement | null>;
  loading?: boolean;
  hasMore?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// ─── Shared CSS ───────────────────────────────────────────────────────────────

const BOOKSHELF_CSS = `
  /* ── Cabinet — transparent, just padding ────────────────────────────── */
  .bs-cabinet { padding: 16px 32px 0; }

  /* ── Book card ──────────────────────────────────────────────────────── */
  .bs-book-card {
    display:flex; flex-direction:column; align-items:center;
    width:100%; cursor:pointer;
  }
  .bs-book-wrap {
    width:100%;
    box-shadow: 4px 8px 12px rgba(0,0,0,.25);
  }

  /* Heavy GPU effects only on hover-capable devices (desktop) */
  @media (hover: hover) and (pointer: fine) {
    .bs-book-card {
      transform-style:preserve-3d; perspective:800px;
    }
    .bs-book-wrap {
      transform-style:preserve-3d;
      transform:rotateY(-10deg) translateZ(0);
      /* box-shadow, NOT filter:drop-shadow — a resting filter makes every card
         a permanent WebKit filter root (offscreen raster + blur per card),
         which multiplied by the feed count exhausts iOS GPU memory */
      transition:transform .35s cubic-bezier(.34,1.56,.64,1), box-shadow .35s ease;
      box-shadow: 4px 8px 12px rgba(0,0,0,.35);
    }
    .bs-book-card:hover .bs-book-wrap {
      transform:rotateY(-20deg) translateY(-14px) scale(1.04);
      box-shadow: 12px 24px 24px rgba(0,0,0,.42);
    }
  }

  /* ── Cover ──────────────────────────────────────────────────────────── */
  .bs-book-cover {
    position:relative; width:100%; aspect-ratio:2/3;
    border-radius:0 4px 4px 0; border-left:3px solid rgba(0,0,0,.18);
    overflow:hidden; background:#1a2a4a;
  }

  /* ── Spine ──────────────────────────────────────────────────────────── */
  .bs-book-spine {
    position:absolute; top:0; left:-18px; width:18px; height:100%;
    border-radius:3px 0 0 3px; box-shadow:-2px 0 8px rgba(0,0,0,.45) inset; display:none;
  }
  .bs-spine--magazine { background:linear-gradient(90deg,#3a2a12 0%,#6b4e20 40%,#8b6830 60%,#5a3e18 100%); }
  .bs-spine--newsletter { background:linear-gradient(90deg,#1a3a5c 0%,#2a5a8c 40%,#3a7ab0 60%,#1a4a70 100%); }

  /* ── Page stack ─────────────────────────────────────────────────────── */
  .bs-book-pages {
    position:absolute; top:1px; right:-7px; bottom:1px; width:7px;
    background:linear-gradient(90deg,#f0ebe0 0%,#e8e0d0 50%,#ddd5c0 100%);
    border-radius:0 3px 3px 0; box-shadow:3px 0 6px rgba(0,0,0,.22);
  }
  .bs-book-pages::after {
    content:''; position:absolute; inset:0;
    background:repeating-linear-gradient(180deg,transparent 0px,rgba(0,0,0,.045) 1px,transparent 2px);
  }

  /* ── Sheen ──────────────────────────────────────────────────────────── */
  .bs-book-sheen { opacity:.6; transition:opacity .3s; }
  .bs-book-card:hover .bs-book-sheen { opacity:.3; }

  /* ── Title ──────────────────────────────────────────────────────────── */
  .bs-book-title { width:100%; font-size:11px; }

  /* ── Carousel nav button ────────────────────────────────────────────── */
  .bs-nav-btn {
    display:inline-flex; align-items:center; justify-content:center;
    width:40px; height:40px; border-radius:0;
    border:1.5px solid #d4c4a0;
    background:#fff;
    color:#6b4e20;
    transition:background .2s, color .2s, border-color .2s, transform .15s;
    cursor:pointer;
  }
  .bs-nav-btn:disabled { opacity:.32; cursor:not-allowed; }
  .bs-nav-btn:not(:disabled):hover {
    background:#a87c3a; color:#fff; border-color:#a87c3a; transform:scale(1.08);
  }
`;

// ─── Book card ────────────────────────────────────────────────────────────────

function BookCard({ item, variant }: { item: BookshelfItem; variant: BookshelfVariant }) {
  const Icon = variant === "magazine" ? BookOpen : FileText;
  const spineClass = variant === "magazine" ? "bs-spine--magazine" : "bs-spine--newsletter";

  return (
    <Link 
      href={item.href} 
      className="bs-book-card group relative" 
      aria-label={`Read ${item.title}`}
      style={variant === "newsletter" ? { width: "75%", margin: "0 auto" } : undefined}
    >
      <div className="bs-book-wrap relative">
        <div className={`bs-book-spine ${spineClass}`} />
        <div className="bs-book-cover">
          {item.coverImage ? (
            <Image src={item.coverImage} alt={item.title} fill className="object-cover"
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-navy px-2 py-4 text-center">
              <Icon className="size-6 text-brand-gold" />
              <span className="text-[9px] font-bold uppercase leading-tight tracking-wide text-white">{item.title}</span>
            </div>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-navy/85 px-2 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <Icon className="size-5 text-brand-gold" />
            <span className="text-[9px] font-extrabold uppercase leading-tight tracking-widest text-white">Read Now</span>
            {item.badge && (
              <span className="mt-1 rounded-full bg-brand-gold/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest text-brand-gold">
                {item.badge}
              </span>
            )}
          </div>
          <div className="bs-book-sheen pointer-events-none absolute inset-y-0 left-0 w-6 bg-[linear-gradient(to_right,#ffffff33,#ffffff00)]" />
        </div>
        <div className="bs-book-pages" />
      </div>
      <p className="bs-book-title mt-2 line-clamp-2 text-center font-bold leading-tight text-gray-700 transition-colors group-hover:text-brand-gold">
        {item.title}
      </p>
    </Link>
  );
}

// ─── Carousel (flat mode) ─────────────────────────────────────────────────────

function CarouselShelf({
  items,
  variant,
  pageSize,
  totalCount,
  countLabel,
}: {
  items: BookshelfItem[];
  variant: BookshelfVariant;
  pageSize: number;
  totalCount?: number;
  countLabel?: string;
}) {
  const pages = chunkArray(items, pageSize);
  const [current, setCurrent] = useState(0);

  if (pages.length === 0) return null;

  const page = pages[current];
  const total = pages.length;

  return (
    <div className="bs-cabinet">
      {/* Header row with count & nav */}
      <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        {totalCount !== undefined ? (
          <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">
            {totalCount} {countLabel ?? (variant === "magazine" ? "edition" : "issue")}{totalCount !== 1 ? "s" : ""}
          </span>
        ) : <div />}

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Dot indicators */}



          <div className="flex gap-4">
            <button
              type="button"
              className="bs-nav-btn -mr-px"
              onClick={() => setCurrent((p) => Math.max(0, p - 1))}
              disabled={current === 0}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              className="bs-nav-btn"
              onClick={() => setCurrent((p) => Math.min(total - 1, p + 1))}
              disabled={current === total - 1}
              aria-label="Next page"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Book grid for current page */}
      <div className="grid grid-cols-2 gap-6 pb-2 sm:grid-cols-3 lg:grid-cols-4">
        {page.map((item) => <BookCard key={item.id} item={item} variant={variant} />)}
      </div>
    </div>
  );
}

// ─── Grouped Shelf ─────────────────────────────────────────────────────────────

function getGroupLabel(date: string | undefined, groupBy: "year" | "month" | undefined) {
  if (!date) return "Unknown Date";
  // Example date: "24 April 2026"
  const parts = date.split(" ");
  if (parts.length >= 3) {
    const month = parts[1];
    const year = parts[2];
    return groupBy === "year" ? year : `${month} ${year}`;
  }
  return date;
}

function GroupedShelf({
  items,
  variant,
  groupBy,
}: {
  items: BookshelfItem[];
  variant: BookshelfVariant;
  groupBy?: "year" | "month";
}) {
  const groups: { label: string; items: BookshelfItem[] }[] = [];
  const groupMap = new Map<string, BookshelfItem[]>();

  for (const item of items) {
    const label = getGroupLabel(item.date, groupBy);
    if (!groupMap.has(label)) {
      const arr: BookshelfItem[] = [];
      groupMap.set(label, arr);
      groups.push({ label, items: arr });
    }
    groupMap.get(label)!.push(item);
  }

  return (
    <div className="flex flex-col">
      {groups.map((group) => (
        <div key={group.label} className="relative flex flex-col">
          {/* Shelf Container */}
          <div className="rounded-t-sm border border-brand-gold/30 bg-[#fbf8f2] px-6 pt-8 pb-4 sm:px-10">
            {/* Group Label */}
            <h3 className="mb-8 text-sm font-extrabold tracking-[0.2em] text-brand-bronze uppercase">
              {group.label}
            </h3>

            <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {group.items.map((item) => (
                <BookCard key={item.id} item={item} variant={variant} />
              ))}
            </div>
          </div>

          {/* Wooden Ledge */}
          <div 
            className="h-[18px] rounded-b-[4px] shadow-[0_12px_24px_rgba(0,0,0,0.15)]"
            style={{
              background: "repeating-linear-gradient(90deg, #c09455 0px, #a37c44 2px, #8a6533 4px)",
              borderBottom: "3px solid #5a3e18"
            }}
          >
            <div className="h-[2px] w-full bg-white/20" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function BookshelfBase({
  items,
  variant = "magazine",
  mode = "grid",
  groupBy,
  pageSize = 4,
  emptyMessage,
  totalCount,
  countLabel,
  sentinelRef,
  loading = false,
  hasMore = false,
}: BookshelfBaseProps) {
  const Icon = variant === "magazine" ? BookOpen : FileText;
  const defaultEmpty = variant === "magazine" ? "No editions on the shelf yet." : "No issues on the shelf yet.";

  if (items.length === 0) {
    return (
      <div className="py-24 text-center">
        <Icon className="mx-auto size-16 text-gray-300" />
        <p className="mt-4 text-sm text-gray-500">{emptyMessage ?? defaultEmpty}</p>
      </div>
    );
  }

  return (
    <>
      <style>{BOOKSHELF_CSS}</style>

      {mode === "carousel" ? (
        /* ── Carousel: flat pages of N books ── */
        <CarouselShelf
          items={items}
          variant={variant}
          pageSize={pageSize}
          totalCount={totalCount}
          countLabel={countLabel}
        />
      ) : mode === "grouped" ? (
        /* ── Grouped Timeline Shelf ── */
        <GroupedShelf items={items} variant={variant} groupBy={groupBy} />
      ) : (
        /* ── Grid: continuous flat list ── */
        <>
          {totalCount !== undefined && (
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">
                {totalCount} {countLabel ?? (variant === "magazine" ? "edition" : "issue")}{totalCount !== 1 ? "s" : ""}
              </span>
            </div>
          )}

          <div className="bs-cabinet">
            <div className="grid grid-cols-2 gap-6 pb-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {items.map((item) => <BookCard key={item.id} item={item} variant={variant} />)}
            </div>
          </div>

          {sentinelRef && <div ref={sentinelRef} className="h-1 py-4" aria-hidden />}

          {loading && (
            <div className="flex items-center justify-center gap-2 py-10">
              <Loader2 className="text-coral size-5 animate-spin" />
              <span className="text-sm font-medium text-gray-600">Loading more…</span>
            </div>
          )}

          {!hasMore && items.length > 0 && !loading && (
            <div className="flex items-center gap-4 py-10">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="shrink-0 text-[10px] font-black tracking-[0.3em] text-gray-300 uppercase">
                You&apos;re all caught up
              </span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
          )}
        </>
      )}

      {/* Render sentinel and loading states for grouped mode as well if needed */}
      {mode === "grouped" && (
        <>
          {sentinelRef && <div ref={sentinelRef} className="h-1 py-4" aria-hidden />}
          
          {loading && (
            <div className="flex items-center justify-center gap-2 py-10">
              <Loader2 className="text-coral size-5 animate-spin" />
              <span className="text-sm font-medium text-gray-600">Loading more…</span>
            </div>
          )}

          {!hasMore && items.length > 0 && !loading && (
            <div className="flex items-center gap-4 py-10">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="shrink-0 text-[10px] font-black tracking-[0.3em] text-gray-300 uppercase">
                You&apos;re all caught up
              </span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
          )}
        </>
      )}
    </>
  );
}
