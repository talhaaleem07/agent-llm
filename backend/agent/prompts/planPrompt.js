// backend/agent/prompts/planPrompt.js

// Prompt for the Plan Node. Strict JSON-only output contract — the Plan
// node is the foundation every later node reads from, so its shape has
// to be reliable.

/**
 * @param {string} title
 * @returns {string}
 */
export function buildPlanPrompt(title) {
  return `You are a senior content strategist planning a blog post.

Blog title: "${title}"

Produce a structured plan for this blog post. Respond with ONLY a single
JSON object — no markdown code fences, no preamble, no explanation.

The JSON object must have exactly these keys:
{
  "subtitle": string,        // one sentence, supports the title, no clickbait
  "tone": string,             // one or two words, e.g. "Conversational", "Technical", "Inspirational"
  "tags": string[],           // 3-5 short topical tags
  "sections": string[]        // 3-5 section headings that structure the body of the post (do not include "Introduction" or "Conclusion" as a heading, those are handled separately)
}

Rules:
- "sections" must be specific to the title's topic, not generic placeholders.
- Keep "subtitle" under 18 words.
- Return raw JSON only.`;
}
