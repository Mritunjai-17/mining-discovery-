import type { StoryHighlightsData } from "@/lib/articleHighlights";

interface ArticleHighlightsProps {
  data: StoryHighlightsData;
}

/**
 * Story Highlights callout shown at the top of the article body so readers can
 * take in the key points at a glance. Renders verbatim CMS highlights, or the
 * CMS summary when the article has no highlights list. Never invents content.
 */
export default function ArticleHighlights({ data }: ArticleHighlightsProps) {
  return (
    <section
      aria-label={data.heading}
      className="bg-news-surface border-brand-gold border-l-2 px-5 py-5 sm:px-7 sm:py-6"
    >
      <div className="flex items-center gap-3">
        <h2 className="font-editorial text-brand-navy text-xl leading-none font-semibold tracking-tight sm:text-[1.375rem]">
          {data.heading}
        </h2>
        <span className="bg-news-rule-strong h-px flex-1" aria-hidden="true" />
      </div>

      {data.mode === "highlights" ? (
        <ul className="mt-5 max-w-[75ch] space-y-3">
          {data.items.map((item) => (
            <li
              key={item}
              className="text-news-ink flex items-start gap-3.5 text-base leading-relaxed sm:text-[1.0625rem]"
            >
              <span
                aria-hidden="true"
                className="bg-brand-gold mt-[0.62em] size-1.5 shrink-0 rotate-45"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-editorial text-news-ink mt-4 max-w-[75ch] text-[1.0625rem] leading-relaxed sm:text-lg sm:leading-[1.65]">
          {data.text}
        </p>
      )}
    </section>
  );
}
