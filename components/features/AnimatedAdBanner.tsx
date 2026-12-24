"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Advertisement } from "@/services/api/advertisements";
import { cn } from "@/lib/utils";

interface AnimatedAdBannerProps {
  ads: Advertisement[];
  className?: string;
  imageClassName?: string;
  sizes?: string;
  fitToImage?: boolean;
  fallbackAspectRatio?: string;
}

export default function AnimatedAdBanner({
  ads,
  className = "",
  imageClassName = "object-cover",
  sizes = "(max-width: 1024px) 100vw, 48rem",
  fitToImage = false,
  fallbackAspectRatio = "1 / 1",
}: AnimatedAdBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (ads.length <= 1) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setIsExiting(true);
      timeout = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % ads.length);
        setIsExiting(false);
      }, 450);
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [ads.length]);

  if (ads.length === 0) return null;

  const currentAd = ads[currentIndex];
  const visibleCount = Math.min(ads.length, 3);
  const imageAspectRatio =
    currentAd.imageWidth > 0 && currentAd.imageHeight > 0
      ? `${currentAd.imageWidth} / ${currentAd.imageHeight}`
      : fallbackAspectRatio;

  return (
    <div
      className={`relative w-full ${className}`}
      style={{ paddingBottom: `${(visibleCount - 1) * 10}px` }}
    >
      {/* The ratio sits on the ad itself, not the padded wrapper, so the image
          always fills the full width at its own proportions. */}
      <div
        className="relative h-full"
        style={{ aspectRatio: fitToImage ? imageAspectRatio : undefined }}
      >
        {ads.map((ad, index) => {
          const offset = (index - currentIndex + ads.length) % ads.length;

          if (offset >= 3) return null;

          const isTop = offset === 0;
          const isMid = offset === 1;

          const translateX = isTop ? "0px" : isMid ? "8px" : "16px";
          const translateY = isTop ? "0px" : isMid ? "8px" : "16px";
          const scale = isTop ? 1 : isMid ? 0.97 : 0.94;
          const opacity = isTop ? (isExiting ? 0 : 1) : isMid ? 0.75 : 0.5;
          const zIndex = isTop ? 30 : isMid ? 20 : 10;

          return (
            <div
              key={ad.id}
              className={cn("absolute inset-0 overflow-hidden rounded-lg shadow-md", {
                "pointer-events-none": !isTop,
              })}
              style={{
                zIndex,
                transform: `translateX(${translateX}) translateY(${translateY}) scale(${scale})`,
                opacity,
                transition: isTop
                  ? "transform 450ms cubic-bezier(0.4,0,0.2,1), opacity 450ms ease"
                  : "transform 450ms cubic-bezier(0.4,0,0.2,1), opacity 450ms ease",
                transformOrigin: "left center",
              }}
            >
              <a
                href={ad.link !== "#" ? ad.link : undefined}
                target={ad.link !== "#" ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="relative block h-full w-full"
                aria-label={ad.altText}
                tabIndex={isTop ? 0 : -1}
                aria-hidden={!isTop}
              >
                <Image
                  src={ad.image}
                  alt={ad.altText}
                  fill
                  className={imageClassName}
                  sizes={sizes}
                  priority={isTop}
                />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
