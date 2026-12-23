"use client";

import { useState } from "react";
import { Bookmark, Check, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useSavedStories, type SavedStoryItem } from "@/hooks/useSavedStories";

interface StoryActionsProps {
  story: SavedStoryItem;
  compact?: boolean;
}

export default function StoryActions({ story, compact = false }: StoryActionsProps) {
  const { saved, toggleSave } = useSavedStories();
  const [copied, setCopied] = useState(false);

  const isSaved = saved.some((item) => item.slug === story.slug);

  const handleBookmark = () => {
    const nowSaved = toggleSave(story);
    toast.success(nowSaved ? "Story saved to your reading list" : "Removed from reading list");
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/news/${story.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Article link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy link");
    }
  };

  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={handleBookmark}
        aria-label={isSaved ? `Remove ${story.title} from saved stories` : `Save ${story.title}`}
        aria-pressed={isSaved}
        title={isSaved ? "Saved" : "Save story"}
        className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-xs font-medium transition-colors ${
          isSaved
            ? "border-brand-gold text-brand-navy bg-amber-50"
            : "border-editorial-border text-editorial-secondary hover:border-brand-navy hover:text-brand-navy bg-white"
        }`}
      >
        <Bookmark className="size-3.5" fill={isSaved ? "currentColor" : "none"} />
        {!compact && <span>{isSaved ? "Saved" : "Save"}</span>}
      </button>

      <button
        type="button"
        onClick={handleShare}
        aria-label={`Copy link to ${story.title}`}
        title="Copy article link"
        className="border-editorial-border text-editorial-secondary hover:border-brand-navy hover:text-brand-navy inline-flex items-center gap-1 rounded-sm border bg-white px-2 py-1 text-xs font-medium transition-colors"
      >
        {copied ? <Check className="size-3.5 text-emerald-700" /> : <Share2 className="size-3.5" />}
        {!compact && <span>{copied ? "Copied" : "Share"}</span>}
      </button>
    </div>
  );
}
