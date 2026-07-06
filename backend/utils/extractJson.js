// backend/utils/extractJson.js

// LLMs wrap JSON in prose or markdown code fences even when explicitly
// told not to. This utility pulls a JSON object out of raw model text
// reliably, so nodes can trust they're calling JSON.parse on something
// that will actually parse.

/**
 * Extracts and parses the first JSON object found in a string.
 * Handles: raw JSON, ```json fenced blocks, and JSON surrounded by prose.
 *
 * @param {string} text
 * @returns {object}
 * @throws {Error} if no valid JSON object could be found/parsed.
 */
export function extractJson(text) {
  if (!text || typeof text !== "string") {
    throw new Error("extractJson: input must be a non-empty string");
  }

  // 1. Try a fenced ```json ... ``` or ``` ... ``` block first.
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    const candidate = fenceMatch[1].trim();
    const parsed = tryParse(candidate);
    if (parsed !== null) return parsed;
  }

  // 2. Fall back to the widest { ... } span in the text.
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const candidate = text.slice(firstBrace, lastBrace + 1);
    const parsed = tryParse(candidate);
    if (parsed !== null) return parsed;
  }

  // 3. Last resort: maybe the whole string is already valid JSON.
  const parsed = tryParse(text.trim());
  if (parsed !== null) return parsed;

  throw new Error("extractJson: no valid JSON object found in model output");
}

function tryParse(candidate) {
  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}
