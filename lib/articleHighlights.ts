import { unescapeHTML } from "@/lib/toc";

export type StoryHighlightsData =
  | {
      mode: "highlights";
      heading: string;
      items: string[];
    }
  | {
      mode: "summary";
      heading: string;
      text: string;
    };

function stripToPlainText(html: string): string {
  return unescapeHTML(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const MAX_HIGHLIGHTS = 5;

const HIGHLIGHTS_HEADING_PATTERN =
  /^(?:(?:key|drill|transaction|release|exploration|operational|financial|program|project|corporate|quarter|q[1-4]|annual|half-year|fy\s*\d{2,4})\s+)*(?:highlights?|key\s+points?|key\s+takeaways?|summary)$/i;

/**
 * Extracts scannable Story Highlights strictly from existing CMS content:
 * 1. If the sanitized article HTML contains an explicit Highlights / Key Points /
 *    Summary heading followed immediately by a list (<ul>/<ol>), extracts up to
 *    5 verbatim list items without rewriting or inferring anything.
 * 2. Otherwise, if the existing CMS short_description/excerpt is present, returns
 *    it as a clean Summary block rather than inventing bullet points.
 * 3. Returns null when neither exists.
 */
export function extractStoryHighlights(
  sanitizedBody: string | null,
  excerpt: string | null
): StoryHighlightsData | null {
  if (sanitizedBody) {
    // Match an explicit heading tag (h2-h4) or standalone bold paragraph heading
    // immediately followed by optional whitespace/short intro? Keep strict: directly followed by ul/ol.
    const pattern =
      /<(?:h[2-4]|p)[^>]*>\s*(?:<(?:strong|b|em)[^>]*>\s*)?([^<:]{3,60}?)\s*:?\s*(?:<\/(?:strong|b|em)>\s*)?<\/(?:h[2-4]|p)>\s*(?:<(?:ul|ol)[^>]*>)([\s\S]*?)<\/(?:ul|ol)>/gi;

    let match: RegExpExecArray | null;
    while ((match = pattern.exec(sanitizedBody)) !== null) {
      const candidateHeading = stripToPlainText(match[1])
        .replace(/[:\-–—]+$/, "")
        .trim();
      if (!HIGHLIGHTS_HEADING_PATTERN.test(candidateHeading)) continue;

      const listHtml = match[2];
      const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
      const items: string[] = [];
      let liMatch: RegExpExecArray | null;

      while ((liMatch = liRegex.exec(listHtml)) !== null && items.length < MAX_HIGHLIGHTS) {
        const text = stripToPlainText(liMatch[1]);
        if (text.length > 0) {
          items.push(text);
        }
      }

      if (items.length > 0) {
        return {
          mode: "highlights",
          heading: "Story Highlights",
          items,
        };
      }
    }
  }

  const cleanExcerpt = excerpt ? stripToPlainText(excerpt) : "";
  if (cleanExcerpt.length > 0) {
    return {
      mode: "summary",
      heading: "Story Summary",
      text: cleanExcerpt,
    };
  }

  return null;
}
