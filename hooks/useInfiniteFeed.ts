import { useState, useEffect, useRef, useCallback } from "react";

export interface FeedResult<T> {
  items: T[];
  pageCount: number;
}

export function useInfiniteFeed<T extends { id: string | number }>(
  initialItems: T[],
  initialPageCount: number,
  fetchFn: (page: number) => Promise<FeedResult<T>>,
  resetDeps: unknown[] = []
) {
  const [items, setItems] = useState<T[]>(initialItems);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialPageCount > 1);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const failures = useRef(0);

  // Reset the feed when its source data (or a caller-provided dependency) changes.
  // Done during render via a previous-value comparison rather than in an effect, so
  // users never see a frame of the old list before the reset takes effect.
  const currentDeps = [initialItems, ...resetDeps];
  const [prevDeps, setPrevDeps] = useState(currentDeps);
  const depsChanged =
    currentDeps.length !== prevDeps.length ||
    currentDeps.some((dep, i) => !Object.is(dep, prevDeps[i]));
  if (depsChanged) {
    setPrevDeps(currentDeps);
    setItems(initialItems);
    setPage(1);
    setHasMore(initialPageCount > 1);
  }

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const nextPage = page + 1;
    try {
      const result = await fetchFn(nextPage);
      failures.current = 0;
      setItems((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const fresh = result.items.filter((a) => !existingIds.has(a.id));
        return [...prev, ...fresh];
      });
      setPage(nextPage);
      setHasMore(nextPage < result.pageCount);
    } catch (err) {
      console.error(err);
      // Without this cap, a failing fetch retries in a tight loop forever:
      // the observer below is rebuilt on every loading toggle and re-fires
      // immediately while the sentinel is inside the rootMargin.
      failures.current += 1;
      if (failures.current >= 3) setHasMore(false);
    }
    setLoading(false);
  }, [loading, hasMore, page, fetchFn]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) void loadMore();
      },
      // 600px: one page of cards (~1300px+) pushes the sentinel back out of
      // range, so loading stops until the user actually scrolls. At 1500px the
      // sentinel never left the margin and the feed drained the entire
      // collection unprompted — unbounded DOM/image growth that killed the
      // tab on iOS Safari.
      { rootMargin: "600px", threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  return { items, loading, hasMore, sentinelRef };
}
