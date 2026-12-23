"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useSavedStories } from "@/hooks/useSavedStories";

export default function SavedStoriesButton() {
  const { saved, removeSaved, clearSaved } = useSavedStories();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open saved stories (${saved.length})`}
        className="border-editorial-border text-editorial-text hover:border-brand-navy hover:text-brand-navy inline-flex items-center gap-1.5 rounded-sm border bg-white px-2.5 py-1 text-xs font-semibold transition-colors"
      >
        <Bookmark
          className="text-brand-bronze size-3.5"
          fill={saved.length > 0 ? "currentColor" : "none"}
        />
        <span>Saved</span>
        {saved.length > 0 && (
          <span className="bg-brand-navy rounded-sm px-1.5 py-0.5 text-[10px] leading-none font-bold text-white tabular-nums">
            {saved.length}
          </span>
        )}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        label="Saved stories reading list"
        backdropClassName="bg-black/40"
        panelClassName="w-full max-w-lg rounded-sm border border-editorial-border bg-white p-6 shadow-xl"
      >
        <div className="border-editorial-border flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="text-brand-navy text-lg font-bold">Saved Stories</h3>
            <p className="text-editorial-meta text-xs">
              Stored locally in your browser for quick reading.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close saved stories"
            className="text-editorial-secondary hover:bg-editorial-surface hover:text-editorial-text inline-flex size-8 items-center justify-center rounded-sm transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {saved.length === 0 ? (
          <p className="text-editorial-secondary py-8 text-center text-sm">
            No saved stories yet. Click <strong>Save</strong> on any homepage story to add it here.
          </p>
        ) : (
          <>
            <ul className="divide-editorial-border mt-2 max-h-80 divide-y overflow-y-auto overscroll-contain">
              {saved.map((item) => (
                <li key={item.slug} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <span className="text-brand-bronze text-xs font-semibold">{item.category}</span>
                    <Link
                      href={`/news/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="text-editorial-text mt-0.5 block text-sm leading-snug font-bold hover:underline"
                    >
                      {item.title}
                    </Link>
                    {item.date && (
                      <time className="text-editorial-meta mt-1 block text-xs">{item.date}</time>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSaved(item.slug)}
                    aria-label={`Remove ${item.title}`}
                    className="text-editorial-meta hover:bg-editorial-surface inline-flex size-7 shrink-0 items-center justify-center rounded-sm transition-colors hover:text-red-700"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-editorial-border mt-4 flex justify-end border-t pt-3">
              <button
                type="button"
                onClick={clearSaved}
                className="text-editorial-secondary text-xs font-semibold transition-colors hover:text-red-700 hover:underline"
              >
                Clear all
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
