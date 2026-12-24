import { slugify } from "@/lib/slugify";
import { unescapeHTML, type TOCItem } from "@/lib/toc";

/**
 * Presentation-only helpers for sanitized CMS article HTML.
 * Nothing here adds, removes, or rewrites article content.
 */

const STANDALONE_BOLD_PARAGRAPH =
  /<p((?:\s[^>]*)?)>(\s*<(?:b|strong)\b[^>]*>(?:\s*<(?:b|strong)\b[^>]*>)?([^<]{3,90})(?:<\/(?:b|strong)>\s*)?<\/(?:b|strong)>\s*)<\/p>/gi;

/**
 * Press releases pasted into the CMS usually express section headings as a
 * paragraph that contains nothing but bold text (`<p><b>Transaction Overview</b></p>`).
 * Tag those paragraphs with a class (and an anchor id) so the stylesheet can set
 * them as editorial subheads and the outline can link to them. The wording is
 * left exactly as authored.
 */
export function markStandaloneSubheads(html: string): string {
  if (!html) return "";
  const seen = new Map<string, number>();
  return html.replace(
    STANDALONE_BOLD_PARAGRAPH,
    (match, attrs: string, inner: string, text: string) => {
      if (/\b(?:class|id)\s*=/i.test(attrs)) return match;
      const base = `section-${slugify(unescapeHTML(text).trim()) || "part"}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count}`;
      return `<p class="editorial-subhead" id="${id}"${attrs}>${inner}</p>`;
    }
  );
}

const EMPTY_PARAGRAPH = /<p\b[^>]*>(?:\s|&nbsp;|&#160;|\u00A0|<br\s*\/?>)*<\/p>/gi;

/**
 * Email-builder markup pasted into the CMS often carries long runs of blank
 * paragraphs used as vertical spacers, which leave screen-high holes in the
 * article. Drop paragraphs that hold nothing but whitespace; no text is touched.
 */
export function removeEmptyParagraphs(html: string): string {
  if (!html) return "";
  return html.replace(EMPTY_PARAGRAPH, "");
}

/** Gives body-level <h1> section titles an anchor id so the outline can link to them. */
export function anchorBodyTitles(html: string): string {
  if (!html) return "";
  const seen = new Map<string, number>();
  return html.replace(
    /<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi,
    (match, attrs: string, content: string) => {
      if (/\bid\s*=/i.test(attrs)) return match;
      const text = unescapeHTML(content.replace(/<[^>]+>/g, " ")).trim();
      if (!text) return match;
      const base = `title-${slugify(text) || "part"}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return `<h1${attrs} id="${count === 0 ? base : `${base}-${count}`}">${content}</h1>`;
    }
  );
}

const OUTLINE_ENTRY = /<(h[123]|p)\b([^>]*)>([\s\S]*?)<\/\1>/gi;

/**
 * Builds the "In this story" outline, in document order, from real headings
 * (h2/h3 with ids) and the bold-paragraph subheads tagged above.
 */
export function extractArticleOutline(processedHtml: string): TOCItem[] {
  if (!processedHtml) return [];
  const items: TOCItem[] = [];
  let match: RegExpExecArray | null;
  OUTLINE_ENTRY.lastIndex = 0;
  while ((match = OUTLINE_ENTRY.exec(processedHtml)) !== null) {
    const [, tag, attrs, content] = match;
    if (tag.toLowerCase() === "p" && !/class="editorial-subhead"/.test(attrs)) continue;
    const id = /\bid="([^"]+)"/.exec(attrs)?.[1];
    if (!id) continue;
    const title = unescapeHTML(content.replace(/<[^>]+>/g, " "))
      .replace(/\s+/g, " ")
      .replace(/:$/, "")
      .trim();
    if (title) items.push({ id, title });
  }
  return items;
}
