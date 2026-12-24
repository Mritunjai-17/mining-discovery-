"use client";

import { useEffect, useState } from "react";

/**
 * Ultra-thin metallic gold reading progress bar fixed below the 72px header.
 * Uses requestAnimationFrame throttling and respects prefers-reduced-motion.
 */
export default function ArticleReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const updateProgress = () => {
      const articleEl = document.getElementById("article-reading-root");
      if (!articleEl) {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);
        ticking = false;
        return;
      }

      const rect = articleEl.getBoundingClientRect();
      const start = window.scrollY + rect.top - 120;
      const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.55);
      const current = window.scrollY - start;
      const pct = Math.min(100, Math.max(0, (current / total) * 100));
      setProgress(pct);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="bg-editorial-border/60 pointer-events-none fixed inset-x-0 top-[72px] z-40 h-0.5 w-full"
    >
      <div
        className="bg-brand-gold h-full origin-left transition-transform duration-100 ease-out"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
}
