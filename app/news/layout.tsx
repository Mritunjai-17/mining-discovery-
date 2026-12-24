import type { ReactNode } from "react";
import { Newsreader } from "next/font/google";
import "./news-editorial.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial-serif",
  display: "swap",
});

export default function NewsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${newsreader.variable} news-editorial-scope min-h-screen`}>{children}</div>
  );
}
