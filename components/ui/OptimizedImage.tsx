import Image from "next/image";

const FIGMA_ASSET_PREFIX = "https://www.figma.com/api/mcp/asset/";

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  unoptimized?: boolean;
  loading?: "eager" | "lazy";
}

export default function OptimizedImage({
  src,
  alt,
  className = "",
  sizes = "100vw",
  priority = false,
  unoptimized,
  loading,
}: OptimizedImageProps) {
  const shouldSkipOptimization = unoptimized ?? src.startsWith(FIGMA_ASSET_PREFIX);
  // `priority` is deprecated in Next.js 16 (it maps to `preload`, which is
  // discouraged when several images could be the LCP depending on the viewport).
  // Translate it to `loading="eager"` per the LCP guidance instead.
  const loadingProp = loading ?? (priority ? "eager" : undefined);

  return (
    <Image
      fill
      src={src}
      alt={alt}
      sizes={sizes}
      loading={loadingProp}
      unoptimized={shouldSkipOptimization}
      className={className}
    />
  );
}
