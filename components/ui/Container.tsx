import { type ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Page-width wrapper. Uses the same container as the global header so content
 * edges line up with the logo and the header button on every page.
 */
export default function Container({ children, className = "" }: ContainerProps) {
  return (
    <div className={`homepage-container ${className}`.trim()}>{children}</div>
  );
}
