import type { ReactNode } from "react";
import "./news-editorial.css";

export default function NewsLayout({ children }: { children: ReactNode }) {
  return <div className="news-editorial-scope min-h-screen">{children}</div>;
}
