// backend/utils/readingTime.js

// Pure, deterministic math used by the Compose Node. No LLM call here —
// this is exactly why Compose is a "no LLM" node in the spec.

const WORDS_PER_MINUTE = 200;

/**
 * @param {string} markdown
 * @returns {number} word count
 */
export function countWords(markdown) {
  if (!markdown) return 0;

  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ") // strip code blocks
    .replace(/[#>*_`~\[\]()]/g, " ") // strip markdown syntax (keep hyphens for hyphenated words)
    .trim();

  if (!plain) return 0;

  return plain.split(/\s+/).filter(Boolean).length;
}

/**
 * @param {number} wordCount
 * @returns {number} reading time in whole minutes, minimum 1
 */
export function estimateReadingTime(wordCount) {
  if (!wordCount || wordCount <= 0) return 1;
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}
