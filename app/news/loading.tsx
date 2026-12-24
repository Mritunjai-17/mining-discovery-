import Container from "@/components/features/news/NewsContainer";

export default function NewsLoading() {
  return (
    <main className="bg-news-paper min-h-screen" aria-busy="true" aria-label="Loading news">
      {/* Masthead skeleton */}
      <div className="border-news-rule border-b py-10">
        <Container>
          <div className="bg-news-surface-deep h-0.5 w-14 animate-pulse" />
          <div className="bg-news-surface-deep mt-4 h-12 w-72 animate-pulse rounded-xs" />
          <div className="bg-news-surface-deep mt-3 h-4 w-full max-w-lg animate-pulse rounded-xs" />
        </Container>
      </div>

      {/* Category tabs skeleton */}
      <div className="border-news-rule border-b py-3.5">
        <Container>
          <div className="flex gap-6 overflow-hidden">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-news-surface-deep h-4 w-24 shrink-0 animate-pulse rounded-xs"
              />
            ))}
          </div>
        </Container>
      </div>

      {/* Featured hero skeleton */}
      <Container className="py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="bg-news-surface-deep aspect-[16/10] w-full animate-pulse rounded-xs" />
            <div className="bg-news-surface-deep mt-5 h-3 w-28 animate-pulse rounded-xs" />
            <div className="bg-news-surface-deep mt-3 h-9 w-11/12 animate-pulse rounded-xs" />
            <div className="bg-news-surface-deep mt-2 h-9 w-4/5 animate-pulse rounded-xs" />
            <div className="bg-news-surface-deep mt-3 h-4 w-full animate-pulse rounded-xs" />
          </div>

          <div className="space-y-6 lg:col-span-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-1 space-y-2">
                  <div className="bg-news-surface-deep h-3 w-24 animate-pulse rounded-xs" />
                  <div className="bg-news-surface-deep h-5 w-full animate-pulse rounded-xs" />
                  <div className="bg-news-surface-deep h-5 w-3/4 animate-pulse rounded-xs" />
                </div>
                <div className="bg-news-surface-deep h-24 w-32 shrink-0 animate-pulse rounded-xs" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
