"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ArticleImageProps {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  fallbackVariant?: "compact" | "lead";
}

/**
 * Editorial image wrapper that gracefully falls back to a refined branded
 * Mining Discovery surface when an image is missing or fails to load.
 */
export default function ArticleImage({
  src,
  alt,
  sizes,
  className,
  loading,
  fetchPriority,
  fallbackVariant = "lead",
}: ArticleImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="bg-brand-navy relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center"
      >
        <div className="bg-brand-gold absolute inset-x-0 top-0 h-0.5" aria-hidden="true" />
        <div className="border-brand-gold/40 flex size-11 items-center justify-center rounded-sm border bg-white/5">
          <span className="font-editorial text-brand-gold text-base font-semibold tracking-wider">
            MD
          </span>
        </div>
        {fallbackVariant === "lead" && (
          <p className="font-editorial mt-3 text-sm tracking-wide text-white/80">
            Mining Discovery
          </p>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      loading={loading}
      fetchPriority={fetchPriority}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
