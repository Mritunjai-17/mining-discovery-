"use client";

import { usePathname } from "next/navigation";
import NewsTicker from "@/components/features/NewsTicker";
import type { NewsArticle } from "@/services/api/news";

interface ConditionalNewsTickerProps {
  articles: NewsArticle[];
}

export default function ConditionalNewsTicker({ articles }: ConditionalNewsTickerProps) {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <NewsTicker articles={articles} />;
}
