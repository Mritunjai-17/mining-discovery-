import { useState, useEffect, useRef, useCallback } from "react";

export interface FeedResult<T> {
  items: T[];
  pageCount: number;
}

interface InfiniteFeedOptions<T> {
  /**
   * Pages to load on scroll before waiting for `loadMore` to be called (e.g. from
   * a button). Without a limit, a long feed keeps moving the footer out of reach.
   */
  maxAutoPages?: number;
  /** Identity used to drop repeats. Must be a stable function. Defaults to `id`. */
  getKey?: (item: T) => string | number;
  /** Items already shown elsewhere on the page, never repeated in the feed. */
  exclude?: T[];
}

const NONE: never[] = [];
const byId = (item: { id: string | number }) => item.id;

/** Items whose key is not in `seen` and not repeated within the list itself. */
function dropRepeats<T>(list: T[], getKey: (item: T) => string | number, seen: T[]): T[] {
  const keys = new Set(seen.map(getKey));
  return list.filter((item) => {
    const key = getKey(item);
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
}

export function useInfiniteFeed<T extends { id: string | number }>(
  initialItems: T[],
  initialPageCount: number,
  fetchFn: (page: number) => Promise<FeedResult<T>>,
  resetDeps: unknown[] = [],
  { maxAutoPages = Infinity, getKey = byId, exclude = NONE }: InfiniteFeedOptions<T> = {}
) {
  const [items, setItems] = useState<T[]>(() => dropRepeats(initialItems, getKey, exclude));
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialPageCount > 1);
  const [failed, setFailed] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const failures = useRef(0);
  // `loading` only updates on the next render, so it cannot stop two calls made
  // in the same frame. This can.
  const inFlight = useRef(false);
  const source = useRef(initialItems);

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
    setItems(dropRepeats(initialItems, getKey, exclude));
    setPage(1);
    setLoading(false);
    setFailed(false);
    setHasMore(initialPageCount > 1);
  }

  useEffect(() => {
    source.current = initialItems;
    inFlight.current = false;
    failures.current = 0;
  }, [initialItems]);

  const loadMore = useCallback(async () => {
    if (inFlight.current || !hasMore) return;
    inFlight.current = true;
    const requestSource = source.current;
    setLoading(true);
    setFailed(false);
    const nextPage = page + 1;
    try {
      const result = await fetchFn(nextPage);
      // The feed was reset (e.g. another category) while this was loading
      if (source.current !== requestSource) return;
      failures.current = 0;
      const fresh = dropRepeats(result.items, getKey, [...exclude, ...items]);
      if (fresh.length > 0) setItems([...items, ...fresh]);
      setPage(nextPage);
      // A page with nothing new means the source is exhausted or repeating
      // itself, whatever its page count says.
      setHasMore(fresh.length > 0 && nextPage < result.pageCount);
    } catch (err) {
      if (source.current !== requestSource) return;
      console.error(err);
      // Without this cap, a failing fetch retries in a tight loop forever:
      // the observer below is rebuilt on every loading toggle and re-fires
      // immediately while the sentinel is inside the rootMargin.
      failures.current += 1;
      if (failures.current >= 3) {
        setFailed(true);
        // Feeds that only load on scroll have no button to retry from
        if (maxAutoPages === Infinity) setHasMore(false);
      }
    }
    inFlight.current = false;
    setLoading(false);
  }, [hasMore, page, items, exclude, getKey, fetchFn, maxAutoPages]);

  const autoLoad = hasMore && !failed && page <= maxAutoPages;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !autoLoad || loading) return;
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
  }, [loadMore, autoLoad, loading]);

  return { items, loading, hasMore, failed, autoLoad, loadMore, sentinelRef };
}
