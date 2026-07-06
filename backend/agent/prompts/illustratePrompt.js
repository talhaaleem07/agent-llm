// backend/agent/prompts/illustratePrompt.js

/**
 * Builds a fal.ai image generation prompt from the blog title and tone.
 * This is a pure function — no LLM call needed for this.
 *
 * @param {{ title: string, tone: string }} input
 * @returns {string}
 */
export function buildImagePrompt({ title, tone }) {
  return `A cinematic, high-quality editorial photograph or digital artwork representing the concept of "${title}". 
Mood: ${tone}. 
Style: professional blog hero image, wide format, visually striking, minimal text, 
sharp focus, rich colors, suitable as a magazine cover or tech blog header. 
No people's faces. No watermarks. No text overlays.`;
}

/**
 * Builds the LLM prompt for palette + eyebrow label.
 * Still used for the color theme and category label.
 *
 * @param {{ title: string, tone: string }} input
 * @returns {string}
 */
export function buildIllustratePrompt({ title, tone }) {
  return `You are a senior visual designer choosing a hero banner color palette for a blog post.

Blog title: "${title}"
Tone: ${tone}

Respond with ONLY a raw JSON object. No markdown fences, no explanation.

{
  "palette": [string, string, string],
  "eyebrow": string
}

PALETTE RULES:
- palette[0]: DARK background color. Rich and deep, NOT black. Examples: #0F2044, #0D3B38, #1E1250.
- palette[1]: VIBRANT accent. Saturated. Examples: #2563EB, #10B981, #7C3AED, #F97316.
- palette[2]: LIGHT highlight. Examples: #F1F5F9, #FAF7F2, #E0F2FE.

TOPIC GUIDANCE:
- Technology/AI → navy + electric blue + light gray
- Business      → dark charcoal + gold + warm white
- Health        → dark forest + emerald + light mint
- Creative      → deep indigo + violet + pale lavender
- Science       → dark teal + cyan + pale blue
- Nature        → dark forest + amber + cream

EYEBROW: 2-4 words category label like "Machine Learning" or "Future of Work".
Return raw JSON only.`;
}