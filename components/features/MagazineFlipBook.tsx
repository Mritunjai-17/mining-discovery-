"use client";

import React, { useRef, useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  BookOpen,
  Download,
} from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const HTMLFlipBook = require("react-pageflip").default;

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface MagazineFlipBookProps {
  pdfUrl?: string | null;
  fallbackLink?: string | null;
  fallbackText?: string | null;
}

interface PageDimensions {
  w: number;
  h: number;
}

/* How many pages on either side of the current spread keep a live <canvas>.
   A buffer of 4 means the next/previous spreads are already rendered before
   the user reaches them, so flipping never reveals a blank page. */
const RENDER_WINDOW = 4;

/* ------------------------------------------------------------------
   Single PDF page — ref forwarded as required by react-pageflip
------------------------------------------------------------------ */
const PdfFlipPage = React.forwardRef<
  HTMLDivElement,
  { pageNumber: number; dims: PageDimensions; active: boolean; dpr: number }
>(({ pageNumber, dims, active, dpr }, ref) => (
  <div
    ref={ref}
    className="flex items-start justify-center overflow-hidden bg-white"
    style={{ width: dims.w, height: dims.h }}
  >
    {/* Only pages near the current spread render a real <canvas>. Off-window
        pages stay as lightweight placeholders so iOS Safari never has to hold
        dozens of live canvases at once (the cause of the tab crash). */}
    {active ? (
      <Page
        pageNumber={pageNumber}
        width={dims.w}
        devicePixelRatio={dpr}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        loading={
          <div className="h-full w-full animate-pulse bg-gray-100" />
        }
      />
    ) : (
      <div className="h-full w-full bg-gray-100" />
    )}
  </div>
));
PdfFlipPage.displayName = "PdfFlipPage";

/* ------------------------------------------------------------------
   Page-label helper.

   react-pageflip fires onFlip with e.data = the RAW 0-based index
   of the left page in the current spread (landscape mode).

   With showCover=true:
     e.data = 0           → front cover  (PDF page 1, shown alone)
     e.data = 1           → PDF pages 2–3
     e.data = 3           → PDF pages 4–5
     e.data = numPages-1  → back cover   (PDF page N, shown alone)
------------------------------------------------------------------ */
function spreadLabel(rawIdx: number, numPages: number): string {
  if (rawIdx === 0) return `Cover · Page 1 of ${numPages}`;
  const left = rawIdx + 1; // rawIdx is 0-based → PDF page = rawIdx+1
  const right = rawIdx + 2;
  if (right > numPages) return `Page ${left} of ${numPages}`;
  return `Pages ${left}–${right} of ${numPages}`;
}

/* ------------------------------------------------------------------
   Main component
------------------------------------------------------------------ */
export default function MagazineFlipBook({
  pdfUrl,
  fallbackLink,
  fallbackText,
}: MagazineFlipBookProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookRef = useRef<any>(null);
  const [numPages, setNumPages] = useState(0);
  // rawIdx mirrors e.data from onFlip (raw left-page index, not spread number)
  const [rawIdx, setRawIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dims, setDims] = useState<PageDimensions>({ w: 420, h: 594 });

  // Cap canvas backing resolution. iOS devices report DPR 2–3, which makes
  // react-pdf rasterize each page at 4–9× the pixels — the multiplier that
  // pushed total canvas memory past Safari's per-tab budget. 1.5 is visually
  // indistinguishable for a half-spread page but slashes memory ~4×.
  const [dpr] = useState(() =>
    typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1
  );

  const goNext = useCallback(() => bookRef.current?.pageFlip()?.flipNext(), []);
  const goPrev = useCallback(() => bookRef.current?.pageFlip()?.flipPrev(), []);

  // isLast: when rawIdx reaches the second-to-last or last page index
  const isFirst = rawIdx === 0;
  const isLast = numPages > 0 && rawIdx >= numPages - 2;

  /* ---- Empty state -------------------------------------------- */
  if (!pdfUrl) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <BookOpen className="size-14 text-gray-300" />
        <p className="text-sm text-gray-600">No PDF available for this edition.</p>
        {fallbackLink && (
          <a
            href={fallbackLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-coral text-sm font-semibold hover:underline"
          >
            {fallbackText ?? "Read Online"}
          </a>
        )}
      </div>
    );
  }

  /* ---- Main render -------------------------------------------- */
  return (
    <div className="flex w-full flex-col items-center gap-6">
      {loading && !error && (
        <div className="flex h-[70vh] w-full animate-pulse items-center justify-center rounded-sm bg-gray-100">
          <Loader2 className="size-8 animate-spin text-gray-400" />
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <BookOpen className="size-12 text-gray-300" />
          <p className="text-sm text-gray-600">Unable to load the PDF.</p>
          <a
            href={pdfUrl}
            download
            className="border-navy text-navy hover:border-coral hover:text-coral inline-flex items-center gap-2 border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Download PDF instead <Download className="size-3" />
          </a>
        </div>
      )}

      <Document
        file={pdfUrl}
        onLoadSuccess={async (pdf) => {
          setNumPages(pdf.numPages);
          try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const firstPage = await (pdf as any).getPage(1);
            const vp = firstPage.getViewport({ scale: 1 });
            const ratio = vp.height / vp.width; // e.g. 1.414 for A4

            if (typeof window !== "undefined") {
              // Reserve header + breadcrumb + controls + padding ≈ 160px
              const maxH = Math.max(300, Math.floor(window.innerHeight - 160));
              // Each page is half the spread; allow 90% of viewport for the full spread
              const maxPageW = Math.floor((window.innerWidth * 0.90) / 2);
              const wByHeight = Math.floor(maxH / ratio);
              const w = Math.min(maxPageW, wByHeight);
              setDims({ w, h: Math.floor(w * ratio) });
            }
          } catch {
            /* keep defaults */
          }
          setLoading(false);
        }}
        onLoadError={() => {
          setLoading(false);
          setError(true);
        }}
        loading={null}
      >
        {!loading && !error && numPages > 0 && (
          <>
            {/* box-shadow, NOT filter:drop-shadow — a filter here makes WebKit
                re-rasterize all live canvases every frame of the flip */}
            <div style={{ boxShadow: "0 24px 48px rgba(0,0,0,0.40)" }}>
              <HTMLFlipBook
                ref={bookRef}
                width={dims.w}
                height={dims.h}
                size="fixed"
                /* ── The two critical fixes ──────────────────────────────────
                   1. usePortrait={false}  → forces two-page landscape spread.
                      The library default is TRUE (portrait/single-page mode),
                      which was the primary cause of the single-page display.
                   2. showCover={true}     → page 1 and last page render alone
                      as hard-cover pages; all internal pages show as spreads. */
                usePortrait={false}
                showCover={true}
                drawShadow={true}
                flippingTime={700}
                mobileScrollSupport={false}
                startZIndex={0}
                onFlip={(e: { data: number }) => setRawIdx(e.data)}
              >
                {Array.from({ length: numPages }, (_, i) => (
                  <PdfFlipPage
                    key={i}
                    pageNumber={i + 1}
                    dims={dims}
                    dpr={dpr}
                    /* Render real canvases only for the current spread plus a
                       buffer on each side, so flipping stays instant while
                       live-canvas memory stays bounded regardless of page
                       count. rawIdx is the 0-based left-page index. */
                    active={Math.abs(i - rawIdx) <= RENDER_WINDOW}
                  />
                ))}
              </HTMLFlipBook>
            </div>

            {/* Navigation */}
            <div className="mt-4 flex flex-col items-center gap-3">
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={isFirst}
                  className="hover:border-coral hover:bg-coral flex size-11 items-center justify-center rounded-full border-2 border-gray-200 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Previous spread"
                >
                  <ChevronLeft className="size-5" />
                </button>

                <span className="min-w-[180px] text-center text-sm font-medium text-gray-600">
                  {spreadLabel(rawIdx, numPages)}
                </span>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={isLast}
                  className="hover:border-coral hover:bg-coral flex size-11 items-center justify-center rounded-full border-2 border-gray-200 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Next spread"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <p className="text-xs text-gray-600">
                  Click the page edge or use arrows to flip
                </p>
                <a
                  href={pdfUrl}
                  download
                  className="text-navy hover:text-coral inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                >
                  <Download className="size-3" /> Download
                </a>
              </div>
            </div>
          </>
        )}
      </Document>
    </div>
  );
}
