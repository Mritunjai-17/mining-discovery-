"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Share2,
  FileText,
  Target,
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import TableOfContents from "./TableOfContents";
import type { TOCItem } from "@/lib/toc";

function getIconForTitle(title: string): React.ReactNode {
  const t = title.toLowerCase();
  if (t.includes("intro")) return <FileText size={12} />;
  if (t.includes("drill") || t.includes("strategic") || t.includes("campaign"))
    return <Target size={12} />;
  if (t.includes("thesis") || t.includes("key") || t.includes("idea"))
    return <Lightbulb size={12} />;
  if (t.includes("financial") || t.includes("analysis"))
    return <TrendingUp size={12} />;
  if (t.includes("risk")) return <AlertTriangle size={12} />;
  if (t.includes("conclusion")) return <CheckCircle size={12} />;
  return <FileText size={12} />;
}

interface ArticleLeftSidebarProps {
  author: string;
  role?: string;
  date: string;
  avatarUrl?: string;
  tocItems: TOCItem[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface ArticleShareSubscribeProps {
  variant?: "desktop" | "mobile";
}

export function ArticleShareSubscribe({ variant = "desktop" }: ArticleShareSubscribeProps) {
  const handleShare = async () => {
    if (typeof window === "undefined") return;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: window.location.href });
      } catch { }
    } else {
      // navigator.clipboard is undefined in non-secure contexts (Safari
      // throws TypeError → unhandled rejection without this guard)
      try {
        await navigator.clipboard?.writeText(window.location.href);
      } catch {}
    }
  };

  const isMobile = variant === "mobile";

  return (
    <div
      className={
        isMobile
          ? "flex items-center gap-3 rounded-sm border border-gray-100 bg-white p-3 shadow-sm"
          : "flex items-center gap-3 border-b border-gray-100 pb-6"
      }
    >
      <button
        type="button"
        onClick={handleShare}
        aria-label="Share article"
        className={
          isMobile
            ? "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm border border-gray-200 px-4 text-xs font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-coral hover:text-coral"
            : "flex size-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-colors hover:border-coral hover:text-coral"
        }
      >
        <Share2 size={15} />
        {isMobile && <span>Share</span>}
      </button>
      <Link
        href="/newsletter"
        className={
          isMobile
            ? "flex min-h-11 flex-1 items-center justify-center rounded-sm bg-navy px-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-brand-bronze"
            : "flex-1 rounded-sm bg-navy py-2 text-center text-[10px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-brand-bronze"
        }
      >
        Subscribe
      </Link>
    </div>
  );
}

export default function ArticleLeftSidebar({
  author,
  role = "Mining Analyst",
  date,
  avatarUrl,
  tocItems,
}: ArticleLeftSidebarProps) {
  const sections = tocItems.map((item) => ({
    id: item.id,
    title: item.title,
    icon: getIconForTitle(item.title),
  }));

  return (
    <div className="flex flex-col pb-6">
      {/* Author info */}
      <div className="flex shrink-0 items-start gap-3 pb-5">
        {avatarUrl ? (
          <div className="relative size-10 shrink-0 overflow-hidden rounded-full">
            <Image
              src={avatarUrl}
              alt={author}
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
        ) : (
          <div
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white"
          >
            {getInitials(author)}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-navy">{author}</p>
          <p className="text-xs text-gray-600">{role}</p>
          <p className="mt-0.5 text-xs text-gray-600">{date}</p>
        </div>
      </div>

      {/* Share + Subscribe */}
      <div className="shrink-0">
        <ArticleShareSubscribe />
      </div>

      {/* Table of Contents */}
      {sections.length > 0 && (
        <div className="flex-1 pt-6">
          <TableOfContents sections={sections} />
        </div>
      )}
    </div>
  );
}
