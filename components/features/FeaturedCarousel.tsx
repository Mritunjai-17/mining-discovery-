"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import StoryActions from "@/components/features/StoryActions";
import type { NewsArticle } from "@/services/api/news";

interface FeaturedCarouselProps {
  slides: NewsArticle[];
  relatedPool?: NewsArticle[];
}

export default function FeaturedCarousel({ slides, relatedPool = [] }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;

  useEffect(() => {
    if (slides.length <= 1 || isPaused || isHovered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);

    return () => clearInterval(timer);
  }, [slides.length, isPaused, isHovered]);

  if (slides.length === 0) return null;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  // Up to 3 genuine related stories in the same category (excluding the slide itself)
  const relatedTo = (slide: NewsArticle) =>
    relatedPool
      .filter(
        (item) => item.documentId !== slide.documentId && item.categorySlug === slide.categorySlug
      )
      .slice(0, 3);

  // Every slide shares one grid cell, so the banner keeps the height of the
  // tallest slide and nothing below it moves when the story changes.
  const slideClass = (index: number) =>
    `col-start-1 row-start-1 transition-opacity duration-500 ${
      index === safeIndex ? "opacity-100" : "pointer-events-none opacity-0"
    }`;

  return (
    <article
      data-lead
      className="pb-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={handleKeyDown}
    >
      <div className="bg-brand-navy overflow-hidden rounded-sm">
        <div className="grid">
          {slides.map((slide, index) => (
            <div key={slide.documentId} inert={index !== safeIndex} className={slideClass(index)}>
              <Link
                href={`/news/${slide.slug}`}
                className="group relative block aspect-video w-full overflow-hidden"
              >
                <OptimizedImage
                  src={slide.image}
                  alt={slide.title}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 62vw, 48vw"
                  priority={index === 0}
                />
              </Link>

              <div className="px-4 pt-4 sm:px-6 sm:pt-5">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/news?category=${slide.categorySlug}`}
                    className="text-brand-gold text-xs font-semibold hover:underline"
                  >
                    {slide.category}
                  </Link>
                  <StoryActions
                    story={{
                      slug: slide.slug,
                      title: slide.title,
                      category: slide.category,
                      date: slide.date,
                    }}
                  />
                </div>

                <h2 className="mt-2.5 text-2xl leading-[1.22] font-bold tracking-tight text-pretty text-white sm:text-[26px] xl:text-[28px]">
                  <Link
                    href={`/news/${slide.slug}`}
                    className="hover:text-brand-gold transition-colors"
                  >
                    {slide.title}
                  </Link>
                </h2>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/70 sm:text-[13px]">
                  {slide.date && <time>{slide.date}</time>}
                  {slide.author && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>By {slide.author}</span>
                    </>
                  )}
                  {slide.readTime && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{slide.readTime}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pb-3 sm:px-6">
          {slides.length > 1 && (
            <div
              className="mt-3 flex items-center gap-1"
              role="region"
              aria-label="Featured stories navigation"
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured story"
                className="inline-flex size-8 items-center justify-center rounded-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="size-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {slides.map((slide, index) => {
                  const isCurrent = index === safeIndex;
                  return (
                    <button
                      key={slide.documentId}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      title={slide.title}
                      aria-label={`Show featured story ${index + 1}: ${slide.title}`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={`inline-flex size-7 items-center justify-center border-b-2 text-xs font-semibold transition-colors ${
                        isCurrent
                          ? "border-brand-gold text-brand-gold"
                          : "border-transparent text-white/75 hover:text-white"
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured story"
                className="inline-flex size-8 items-center justify-center rounded-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={
                  isPaused ? "Resume featured story rotation" : "Pause featured story rotation"
                }
                aria-pressed={isPaused}
                title={isPaused ? "Resume rotation" : "Pause rotation"}
                className="ml-auto inline-flex size-8 items-center justify-center rounded-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                {isPaused ? <Play className="size-3" /> : <Pause className="size-3" />}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid">
        {slides.map((slide, index) => {
          const relatedLinks = relatedTo(slide);
          return (
            <div key={slide.documentId} inert={index !== safeIndex} className={slideClass(index)}>
              {slide.excerpt && (
                <p className="text-editorial-secondary mt-4 text-[15px] leading-[1.6]">
                  {slide.excerpt}
                </p>
              )}
              {relatedLinks.length > 0 && (
                <ul className="mt-3.5 space-y-1.5">
                  {relatedLinks.map((item) => (
                    <li key={item.documentId} className="flex items-start gap-2 text-sm">
                      <span aria-hidden="true" className="text-brand-bronze mt-0.5">
                        •
                      </span>
                      <Link
                        href={`/news/${item.slug}`}
                        className="text-editorial-text leading-snug font-medium hover:underline"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
