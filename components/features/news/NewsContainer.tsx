import { type ReactNode } from "react";

interface NewsContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Page container for every /news route. It reuses the global header's own
 * `.homepage-container` (same max-width and inline padding), so news content
 * starts under the logo's left edge and ends under the header CTA's right edge.
 */
export default function NewsContainer({ children, className = "" }: NewsContainerProps) {
  return <div className={`homepage-container ${className}`.trim()}>{children}</div>;
}
