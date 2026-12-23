import sanitizeHtml from "sanitize-html";

/**
 * Sanitizes article HTML coming from the CMS (Strapi/CKEditor) before it is
 * rendered with `dangerouslySetInnerHTML`.
 *
 * Two jobs:
 *  1. SECURITY — strip anything that could run script in a reader's browser:
 *     <script>, inline event handlers (onerror/onclick/…), `javascript:` URLs,
 *     and any tag/attribute not on the allowlist below. Iframes are permitted
 *     only from a small set of trusted embed hosts.
 *  2. LAYOUT — remove a few inline-style declarations that commonly break the
 *     article column when authors paste rich content (position/float/oversized
 *     widths).
 */

/** Hosts allowed to be embedded via <iframe> (video / audio / social embeds). */
const TRUSTED_IFRAME_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "open.spotify.com",
  "platform.twitter.com",
  "twitter.com",
  "x.com",
];

// Lengths in units that cannot force the article column to overflow horizontally
// (deliberately excludes vw / vmax, which the old layout pass stripped).
const SAFE_LENGTH = /^\d+(?:\.\d+)?(?:px|em|rem|%|pt|ch)$/i;

/**
 * Inline-style allowlist. sanitize-html drops any declaration whose property is
 * absent here, or whose value matches none of the listed patterns — so layout-
 * and clickjacking-relevant properties (position, float, z-index, transform, …)
 * are removed simply by not being listed, while common author styling survives.
 * This runs on the *parsed* style attribute, so it can never corrupt article
 * text that merely mentions a style declaration (e.g. inside <code>).
 */
const ALLOWED_STYLES: NonNullable<sanitizeHtml.IOptions["allowedStyles"]> = {
  "*": {
    color: [/.*/],
    "background-color": [/.*/],
    "text-align": [/^(?:left|right|center|justify)$/i],
    "text-decoration": [/.*/],
    "text-transform": [/.*/],
    "font-weight": [/.*/],
    "font-style": [/.*/],
    "font-family": [/.*/],
    "font-size": [SAFE_LENGTH, /^(?:xx?-)?(?:small|large)$|^medium$|^smaller$|^larger$/i],
    "line-height": [/.*/],
    "letter-spacing": [/.*/],
    width: [SAFE_LENGTH],
    height: [SAFE_LENGTH],
    "max-width": [SAFE_LENGTH],
  },
};

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  // Defaults already cover headings, lists, tables, blockquote, code, figure,
  // span, links, etc. We add media tags on top.
  allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "iframe"],
  allowedAttributes: {
    "*": ["class", "id", "style"],
    a: ["href", "name", "target", "rel"],
    img: ["src", "srcset", "sizes", "alt", "title", "width", "height", "loading"],
    iframe: [
      "src",
      "width",
      "height",
      "allow",
      "allowfullscreen",
      "frameborder",
      "loading",
      "title",
    ],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan"],
  },
  // Restrict which inline-style declarations survive (see ALLOWED_STYLES above).
  allowedStyles: ALLOWED_STYLES,
  // `javascript:` and other script-bearing schemes are excluded by omission.
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https", "data"] },
  allowedIframeHostnames: TRUSTED_IFRAME_HOSTS,
  // Any link that opens in a new tab gets rel="noopener noreferrer".
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

export function sanitizeArticleHtml(html: string | null): string {
  if (!html) return "";
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}
