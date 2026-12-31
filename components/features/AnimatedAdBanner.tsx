"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Advertisement } from "@/services/api/advertisements";

const ROTATE_MS = 3000;

interface AnimatedAdBannerProps {
  ads: Advertisement[];
  /** Displayed width at each breakpoint, so the browser picks the right file. */
  sizes: string;
  /** Extra width limit in px, e.g. to stop square ads filling a tablet. */
  maxWidth?: number;
  className?: string;
}

/**
 * Labelled advertisement slot that cross-fades through its ads.
 *
 * The frame fills its container but never exceeds the largest ad's natural
 * width, and takes the ratio of the tallest ad. So every ad is shown whole, none
 * is enlarged, and the page does not move when the next one comes in.
 */
export default function AnimatedAdBanner({
  ads,
  sizes,
  maxWidth = Infinity,
  className = "",
}: AnimatedAdBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (ads.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ads.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [ads.length, isPaused]);

  if (ads.length === 0) return null;

  const safeIndex = currentIndex < ads.length ? currentIndex : 0;
  const nextIndex = (safeIndex + 1) % ads.length;
  const previousIndex = (safeIndex - 1 + ads.length) % ads.length;

  const measured = ads.filter((ad) => ad.imageWidth > 0 && ad.imageHeight > 0);
  const widest = Math.max(0, ...measured.map((ad) => ad.imageWidth));
  const aspectRatio =
    measured.length > 0 ? Math.min(...measured.map((ad) => ad.imageWidth / ad.imageHeight)) : 1;
  const frameWidth = Math.min(widest || Infinity, maxWidth);

  return (
    <div
      className={`mx-auto w-full ${className}`.trim()}
      style={{ maxWidth: Number.isFinite(frameWidth) ? frameWidth : undefined }}
    >
      <p className="text-editorial-meta mb-2 text-center text-[11px] leading-4 font-medium tracking-wider uppercase">
        Advertisement
      </p>
      <div
        data-ad-frame
        className="relative w-full"
        style={{ aspectRatio }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        {ads.map((ad, index) => {
          // Only the outgoing, current and upcoming ads need to be in the page
          if (index !== safeIndex && index !== nextIndex && index !== previousIndex) return null;
          const isCurrent = index === safeIndex;
          const hasLink = ad.link !== "#";
          return (
            <a
              key={ad.id}
              href={hasLink ? ad.link : undefined}
              target={hasLink ? "_blank" : undefined}
              rel="noopener noreferrer"
              aria-label={ad.altText}
              inert={!isCurrent}
              // An ad smaller than the frame stays at its natural size, centred
              style={{
                maxWidth: ad.imageWidth || undefined,
                maxHeight: ad.imageHeight || undefined,
              }}
              className={`absolute inset-0 m-auto transition-opacity duration-500 ${
                isCurrent ? "opacity-100" : "opacity-0"
              }`}
            >
              <picture>
                {ad.imageSrcSet && <source srcSet={ad.imageSrcSet} sizes={sizes} />}
                <Image
                  src={ad.image}
                  alt={ad.altText}
                  fill
                  sizes={sizes}
                  className="object-contain"
                />
              </picture>
            </a>
          );
        })}
      </div>
    </div>
  );
}
