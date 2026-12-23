"use client";

import Image from "next/image";
import { Download, Eye, FileText, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";

export interface DocumentCardProps {
  title: string;
  subtitle?: string;
  description?: string;
  image?: string;
  headshot?: string; // specific to CEO
  pdfUrl?: string | null;
  badge?: string;
  isNewsletter?: boolean;
  href: string;
}

export default function DocumentCard({
  title,
  subtitle,
  description,
  image,
  headshot,
  pdfUrl,
  badge,
  isNewsletter,
  href,
}: DocumentCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const activate = () => {
    if (isNewsletter) router.push(href);
    else setIsOpen(true);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Ignore clicks that land on an inner control (download link / View Details
    // button) — those handle themselves; this is just the whole-card shortcut.
    if ((e.target as HTMLElement).closest("a, button")) return;
    activate();
  };

  return (
    <>
      {/* The card is a mouse convenience target; keyboard/AT users activate it
          via the real "View Details" button below, so the article itself is not
          a button (which must not contain the nested download link). */}
      <article
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-lg"
        onClick={handleCardClick}
      >
        <div className="relative aspect-3/4 w-full shrink-0 overflow-hidden bg-navy">
          {image ? (
            <Image
              src={image}
              alt={title}
              fill
              className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : headshot ? (
            <Image
              src={headshot}
              alt={title}
              fill
              className="object-cover object-top"
              sizes="(max-width: 640px) 100vw, 25vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <FileText className="size-16 text-gray-300" />
            </div>
          )}

          {headshot && image && (
            <div className="absolute right-3 bottom-3 size-14 overflow-hidden rounded-full border-2 border-white shadow-md">
              <Image
                src={headshot}
                alt={`${title} headshot`}
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>
          )}

          {badge && (
            <span className="bg-coral absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-white shadow-sm">
              {badge}
            </span>
          )}
        </div>

        <div className="bg-navy shrink-0 px-4 py-3">
          <p className="line-clamp-1 text-sm font-extrabold text-white">{title}</p>
          {subtitle && (
            <p className="text-coral mt-0.5 line-clamp-1 text-xs leading-snug font-semibold">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          {description && (
            <p className="line-clamp-3 text-xs leading-relaxed text-gray-600">{description}</p>
          )}

          <div className="mt-auto flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={activate}
              aria-label={isNewsletter ? `Read ${title}` : `View details for ${title}`}
              className="text-navy hover:text-coral inline-flex items-center gap-1.5 rounded text-xs font-bold transition-colors focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <Eye className="size-4" /> View Details
            </button>

            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                download
                className="text-navy hover:text-coral inline-flex items-center gap-1.5 text-xs font-bold transition-colors"
              >
                <Download className="size-4" /> Download
              </a>
            )}
          </div>
        </div>
      </article>

      {/* Modal for CEO/Company profiles to display description + direct PDF link */}
      <Modal
        open={!isNewsletter && isOpen}
        onClose={() => setIsOpen(false)}
        label={title}
        backdropClassName="bg-black/70 backdrop-blur-sm"
        panelClassName="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Close button */}
        <button
          type="button"
          aria-label="Close"
          className="absolute top-4 right-4 z-20 rounded-full bg-black/30 p-3 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
          onClick={() => setIsOpen(false)}
        >
          <X className="size-5" />
        </button>

        <div className="flex flex-col md:flex-row md:h-[78vh]">
              {/* ── Image panel: full-bleed, no padding ── */}
              <div className="relative h-72 shrink-0 overflow-hidden md:h-full md:w-1/2">
                {image || headshot ? (
                  <Image
                    src={(image || headshot)!}
                    alt={title}
                    fill
                    priority
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-navy">
                    <FileText className="size-16 text-gray-300" />
                  </div>
                )}

                {/* Gradient fade at bottom of image for text legibility */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-black/60 to-transparent" />

                {/* Name/title overlay at bottom of image on mobile */}
                <div className="absolute inset-x-0 bottom-0 p-5 md:hidden">
                  <p className="text-lg font-extrabold leading-tight text-white drop-shadow">{title}</p>
                  {subtitle && <p className="mt-0.5 text-sm font-semibold text-amber-300">{subtitle}</p>}
                </div>

                {badge && (
                  <span className="bg-coral absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-bold text-white shadow-sm">
                    {badge}
                  </span>
                )}

                {/* Headshot bubble when both coverImage + headshot exist */}
                {headshot && image && (
                  <div className="absolute right-4 bottom-4 size-16 overflow-hidden rounded-full border-2 border-white shadow-xl">
                    <Image
                      src={headshot}
                      alt={`${title} headshot`}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                )}
              </div>

              {/* ── Content panel ── */}
              <div className="flex flex-1 flex-col overflow-y-auto p-7 md:p-8">
                {/* Name + designation (hidden on mobile, shown here on desktop) */}
                <div className="hidden md:block">
                  <span className="text-coral text-[10px] font-extrabold tracking-widest uppercase">
                    {subtitle ? "Executive Profile" : "Company Profile"}
                  </span>
                  <h2 className="text-navy mt-1 text-2xl font-extrabold leading-tight">{title}</h2>
                  {subtitle && (
                    <p className="text-coral mt-1 text-sm font-semibold">{subtitle}</p>
                  )}
                  <div className="bg-brand-gold mt-4 h-0.5 w-10 rounded-full" />
                </div>

                {description ? (
                  <div className="mt-5 md:mt-6">
                    <p className="line-clamp-[7] text-sm leading-relaxed text-gray-600">
                      {description.replace(/\n+/g, " ")}
                    </p>
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-gray-400 italic">No description available.</p>
                )}

                {/* CTA buttons pinned at bottom */}
                <div className="mt-auto pt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={href}
                    className="bg-navy hover:bg-brand-navy/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold text-white transition-all"
                  >
                    <Eye className="size-4" /> Open PDF Reader
                  </Link>
                  {pdfUrl && (
                    <a
                      href={pdfUrl}
                      download
                      className="text-navy inline-flex items-center gap-2 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-gray-50"
                    >
                      <Download className="size-4" /> Download
                    </a>
                  )}
                </div>
              </div>
            </div>
      </Modal>
    </>
  );
}
