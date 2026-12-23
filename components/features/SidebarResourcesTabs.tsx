"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, ExternalLink, Eye, FileText, Layers, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import type { Magazine } from "@/services/api/magazines";
import type { Project } from "@/services/api/projects";
import type { Report } from "@/services/api/reports";

interface SidebarResourcesTabsProps {
  magazines: Magazine[];
  projects: Project[];
  reports: Report[];
}

type TabKey = "magazines" | "projects" | "reports";

export default function SidebarResourcesTabs({
  magazines,
  projects,
  reports,
}: SidebarResourcesTabsProps) {
  const tabs: { key: TabKey; label: string; count: number }[] = [
    ...(magazines.length > 0
      ? [{ key: "magazines" as const, label: "Magazines", count: magazines.length }]
      : []),
    ...(projects.length > 0
      ? [{ key: "projects" as const, label: "Projects", count: projects.length }]
      : []),
    ...(reports.length > 0
      ? [{ key: "reports" as const, label: "Reports", count: reports.length }]
      : []),
  ];

  const [activeTab, setActiveTab] = useState<TabKey>(tabs[0]?.key ?? "magazines");
  const [previewMag, setPreviewMag] = useState<Magazine | null>(null);

  if (tabs.length === 0) return null;

  const currentTab = tabs.some((t) => t.key === activeTab) ? activeTab : tabs[0].key;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Publications, projects, and reports"
        className="border-editorial-border mb-5 flex items-center gap-4 border-b"
      >
        {tabs.map((tab) => {
          const isActive = currentTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 pb-2.5 text-sm font-bold whitespace-nowrap transition-colors ${
                isActive
                  ? "border-brand-gold text-brand-navy"
                  : "text-editorial-secondary hover:text-brand-navy border-transparent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {currentTab === "magazines" && (
        <div>
          <div className="divide-editorial-border divide-y">
            {magazines.map((mag) => (
              <div
                key={mag.documentId}
                className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0"
              >
                <Link
                  href={`/magazine/${mag.documentId}`}
                  className="group border-editorial-border bg-editorial-surface relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-[2px] border"
                >
                  {mag.coverImage ? (
                    <Image
                      src={mag.coverImage}
                      alt={mag.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      sizes="56px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <BookOpen className="text-editorial-meta size-5" />
                    </div>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <span className="text-brand-bronze text-xs font-semibold">Magazine</span>
                  <h3 className="text-editorial-text mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold">
                    <Link href={`/magazine/${mag.documentId}`} className="hover:underline">
                      {mag.title}
                    </Link>
                  </h3>
                  {mag.publishDate && (
                    <time className="text-editorial-meta mt-1 block text-xs">
                      {mag.publishDate}
                    </time>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewMag(mag)}
                    className="text-brand-navy hover:text-brand-bronze mt-1.5 inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline"
                  >
                    <Eye className="size-3" />
                    <span>Quick preview</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/magazine"
            className="text-brand-navy hover:text-brand-bronze mt-4 inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:underline"
          >
            <span>View all editions</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}

      {currentTab === "projects" && (
        <div className="divide-editorial-border divide-y">
          {projects.map((p) => (
            <div key={p.documentId} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
              <div className="bg-editorial-surface relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[4px]">
                {p.image ? (
                  <Image src={p.image} alt={p.title} fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Layers className="text-editorial-meta size-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-brand-bronze text-xs font-semibold">Project</span>
                <h3 className="text-editorial-text mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold">
                  {p.title}
                </h3>
                {p.description && (
                  <p className="text-editorial-secondary mt-1 line-clamp-2 text-xs leading-relaxed">
                    {p.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {currentTab === "reports" && (
        <div className="divide-editorial-border divide-y">
          {reports.map((r) => (
            <div key={r.documentId} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
              <div className="bg-editorial-surface relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[4px]">
                {r.image ? (
                  <Image src={r.image} alt={r.title} fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <FileText className="text-editorial-meta size-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-brand-bronze text-xs font-semibold">Report</span>
                <h3 className="text-editorial-text mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold">
                  {r.title}
                </h3>
                {r.date && <time className="text-editorial-meta mt-1 block text-xs">{r.date}</time>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={previewMag !== null}
        onClose={() => setPreviewMag(null)}
        label={previewMag ? `Preview ${previewMag.title}` : "Magazine preview"}
        backdropClassName="bg-black/45"
        panelClassName="w-full max-w-xl rounded-sm border border-editorial-border bg-white p-6 shadow-xl"
      >
        {previewMag && (
          <div>
            <div className="border-editorial-border flex items-start justify-between gap-4 border-b pb-3">
              <div>
                <span className="text-brand-bronze text-xs font-semibold">Digital Magazine</span>
                <h3 className="text-brand-navy mt-0.5 text-xl font-bold">{previewMag.title}</h3>
                {previewMag.publishDate && (
                  <time className="text-editorial-meta mt-1 block text-xs">
                    Published {previewMag.publishDate}
                  </time>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewMag(null)}
                aria-label="Close magazine preview"
                className="text-editorial-secondary hover:bg-editorial-surface hover:text-editorial-text inline-flex size-8 shrink-0 items-center justify-center rounded-sm transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-[140px_1fr]">
              <div className="border-editorial-border bg-editorial-surface relative mx-auto aspect-[3/4] w-36 overflow-hidden rounded-[2px] border sm:mx-0 sm:w-full">
                {previewMag.coverImage ? (
                  <Image
                    src={previewMag.coverImage}
                    alt={previewMag.title}
                    fill
                    className="object-cover"
                    sizes="140px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <BookOpen className="text-editorial-meta size-8" />
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-4">
                <p className="text-editorial-secondary text-sm leading-relaxed">
                  {previewMag.description ||
                    "Read this Mining Discovery digital edition for industry reports, executive interviews, and global market analysis."}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/magazine/${previewMag.documentId}`}
                    onClick={() => setPreviewMag(null)}
                    className="bg-brand-navy hover:bg-brand-bronze inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <span>Open Digital Reader</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                  {previewMag.pdfUrl && (
                    <a
                      href={previewMag.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-editorial-border text-editorial-text hover:border-brand-navy hover:text-brand-navy inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-xs font-semibold transition-colors"
                    >
                      <span>Open PDF</span>
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
