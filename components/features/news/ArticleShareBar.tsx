"use client";

import { useState } from "react";
import { Bookmark, Check, Link2, Mail, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useSavedStories } from "@/hooks/useSavedStories";

interface ArticleShareBarProps {
  title: string;
  slug: string;
  category: string;
  date: string;
  url: string;
  orientation?: "horizontal" | "compact";
}

/**
 * Refined editorial social sharing bar with copy link, LinkedIn, X, Email,
 * native share fallback, and reading-list bookmark integration.
 */
export default function ArticleShareBar({
  title,
  slug,
  category,
  date,
  url,
  orientation = "horizontal",
}: ArticleShareBarProps) {
  const [copied, setCopied] = useState(false);
  const { saved, toggleSave } = useSavedStories();
  const isSaved = saved.some((item) => item.slug === slug);

  const shareUrl = url;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      const activeUrl = typeof window !== "undefined" ? window.location.href : shareUrl;
      await navigator.clipboard?.writeText(activeUrl);
      setCopied(true);
      toast.success("Article link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const handleNativeShare = async () => {
    if (typeof window === "undefined") return;
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {
        // User cancelled or share dismissed
        return;
      }
    }
    await handleCopy();
  };

  const handleSave = () => {
    const nowSaved = toggleSave({ slug, title, category, date });
    toast.success(nowSaved ? "Saved to your reading list" : "Removed from reading list");
  };

  const btnClass =
    "border-news-rule-strong text-brand-navy hover:border-brand-gold hover:text-brand-bronze inline-flex size-9 items-center justify-center rounded-xs border bg-white transition-colors";

  return (
    <div
      className={
        orientation === "compact"
          ? "flex flex-wrap items-center gap-2"
          : "flex flex-wrap items-center gap-2"
      }
      aria-label="Share article"
    >
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy article link"
        title="Copy link"
        className={`${btnClass} ${orientation === "horizontal" ? "w-auto gap-1.5 px-3 text-xs font-semibold" : ""}`}
      >
        {copied ? <Check className="size-3.5 text-emerald-700" /> : <Link2 className="size-3.5" />}
        {orientation === "horizontal" && <span>{copied ? "Copied" : "Copy link"}</span>}
      </button>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
        className={`${btnClass} text-xs font-bold`}
      >
        in
      </a>

      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        title="Share on X"
        className={`${btnClass} text-xs font-bold`}
      >
        𝕏
      </a>

      <a
        href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
        aria-label="Share via email"
        title="Share via email"
        className={btnClass}
      >
        <Mail className="size-3.5" />
      </a>

      <button
        type="button"
        onClick={handleNativeShare}
        aria-label="Share article"
        title="Share"
        className={btnClass}
      >
        <Share2 className="size-3.5" />
      </button>

      <button
        type="button"
        onClick={handleSave}
        aria-pressed={isSaved}
        aria-label={isSaved ? "Remove from saved stories" : "Save story"}
        title={isSaved ? "Saved" : "Save story"}
        className={`inline-flex h-9 items-center gap-1.5 rounded-xs border px-3 text-xs font-semibold transition-colors ${
          isSaved
            ? "border-brand-gold text-brand-navy bg-amber-50"
            : "border-news-rule-strong text-brand-navy hover:border-brand-gold hover:text-brand-bronze bg-white"
        }`}
      >
        <Bookmark className="size-3.5" fill={isSaved ? "currentColor" : "none"} />
        <span className={orientation === "compact" ? "sr-only" : ""}>
          {isSaved ? "Saved" : "Save"}
        </span>
      </button>
    </div>
  );
}
