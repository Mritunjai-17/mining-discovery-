"use client";

import { useCallback, useSyncExternalStore } from "react";

export interface SavedStoryItem {
  slug: string;
  title: string;
  category: string;
  date: string;
}

const STORAGE_KEY = "md_saved_stories_v1";
const EMPTY_LIST: SavedStoryItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: SavedStoryItem[] = EMPTY_LIST;

function readSnapshot(): SavedStoryItem[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_LIST;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? (parsed as SavedStoryItem[]) : EMPTY_LIST;
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

function writeSnapshot(items: SavedStoryItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = items;
    listeners.forEach((listener) => listener());
  } catch {
    // ignore storage quota / private mode errors
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerSnapshot(): SavedStoryItem[] {
  return EMPTY_LIST;
}

export function useSavedStories() {
  const saved = useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);

  const toggleSave = useCallback((story: SavedStoryItem) => {
    const current = readSnapshot();
    const exists = current.some((item) => item.slug === story.slug);
    const next = exists
      ? current.filter((item) => item.slug !== story.slug)
      : [story, ...current].slice(0, 20);
    writeSnapshot(next);
    return !exists;
  }, []);

  const removeSaved = useCallback((slug: string) => {
    const current = readSnapshot();
    writeSnapshot(current.filter((item) => item.slug !== slug));
  }, []);

  const clearSaved = useCallback(() => {
    writeSnapshot([]);
  }, []);

  return { saved, toggleSave, removeSaved, clearSaved };
}
