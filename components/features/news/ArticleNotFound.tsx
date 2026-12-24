import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Container from "@/components/features/news/NewsContainer";

/** Editorial empty state shown when an article slug cannot be resolved. */
export default function ArticleNotFound() {
  return (
    <main className="bg-news-paper flex min-h-[60vh] items-center py-20">
      <Container>
        <div className="bg-news-surface border-news-rule mx-auto max-w-xl rounded-xs border px-8 py-14 text-center">
          <div className="bg-brand-gold mx-auto mb-5 h-0.5 w-12" aria-hidden="true" />
          <h1 className="font-editorial text-brand-navy text-3xl font-semibold sm:text-4xl">
            Article Not Found
          </h1>
          <p className="text-news-muted mt-3 text-sm leading-relaxed">
            The story you&apos;re looking for may have moved or is no longer available.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/news"
              className="bg-brand-navy hover:bg-brand-bronze inline-flex items-center gap-2 rounded-xs px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back to News
            </Link>
            <Link
              href="/"
              className="border-news-rule-strong text-brand-navy hover:border-brand-gold inline-flex items-center rounded-xs border bg-white px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              Home
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
