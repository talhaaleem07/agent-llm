// backend/utils/sanitizeHtml.js

const SCRIPT_TAG_RE = /<script[\s\S]*?>[\s\S]*?<\/script>/gi;
const STYLE_TAG_RE = /<style[\s\S]*?>[\s\S]*?<\/style>/gi;
const ON_ATTR_RE = /\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_HREF_RE = /(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi;
const DATA_URI_RE = /(href|src)\s*=\s*("|')\s*data:[^"']*\2/gi;
const IFRAME_OBJECT_EMBED_RE = /<(iframe|object|embed)[\s\S]*?>[\s\S]*?<\/\1>/gi;
const META_REFRESH_RE = /<meta[^>]+http-equiv\s*=\s*("|')refresh\1[^>]*>/gi;
const BASE_TAG_RE = /<base[\s\S]*?>/gi;

/**
 * Strips script tags, inline event handlers, javascript:/data: URIs,
 * embed/iframe/object tags, meta-refresh redirects, and base tags from
 * an HTML string.
 *
 * @param {string} html
 * @returns {string} sanitized HTML
 */
export function sanitizeHtml(html) {
  if (!html) return "";

  return html
    .replace(SCRIPT_TAG_RE, "")
    .replace(STYLE_TAG_RE, "")
    .replace(IFRAME_OBJECT_EMBED_RE, "")
    .replace(META_REFRESH_RE, "")
    .replace(BASE_TAG_RE, "")
    .replace(ON_ATTR_RE, "")
    .replace(JS_HREF_RE, "")
    .replace(DATA_URI_RE, "");
}