"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface TickerItem {
  slug: string;
  title: string;
}

interface VerticalTickerProps {
  items: TickerItem[];
}

export default function VerticalTicker({ items }: VerticalTickerProps) {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (items.length <= 1) return;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setAnimating(true);
      timeout = setTimeout(() => {
        setCurrent((prev) => (prev + 1) % items.length);
        setAnimating(false);
      }, 350);
    }, 3500);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <div className="relative h-5 overflow-hidden">
      <Link
        href={`/news/${items[current].slug}`}
        className="absolute inset-0 flex items-center"
        style={{
          transform: animating ? "translateY(-110%)" : "translateY(0)",
          opacity: animating ? 0 : 1,
          transition: "transform 350ms cubic-bezier(0.4,0,0.2,1), opacity 350ms ease",
        }}
      >
        <span className="hover:text-coral text-xs font-medium whitespace-nowrap text-white transition-colors">
          {items[current].title}
        </span>
      </Link>
    </div>
  );
}
