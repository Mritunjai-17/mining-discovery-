"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import Container from "@/components/features/news/NewsContainer";

export default function NewsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="bg-news-paper flex min-h-[60vh] items-center py-20">
      <Container>
        <div className="bg-news-surface border-news-rule mx-auto max-w-xl rounded-xs border px-8 py-12 text-center">
          <div className="bg-brand-gold mx-auto mb-5 h-0.5 w-12" aria-hidden="true" />
          <h1 className="font-editorial text-brand-navy text-3xl font-semibold">
            Unable to load news right now
          </h1>
          <p className="text-news-muted mt-3 text-sm leading-relaxed">
            We experienced a temporary interruption retrieving the latest mining dispatches. Please
            try again in a moment.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="bg-brand-navy hover:bg-brand-bronze inline-flex items-center gap-2 rounded-xs px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors"
            >
              <RefreshCw className="size-3.5" />
              Try Again
            </button>
            <Link
              href="/"
              className="border-news-rule-strong text-brand-navy hover:border-brand-gold inline-flex items-center rounded-xs border bg-white px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
