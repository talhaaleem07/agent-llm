// backend/agent/prompts/writePrompt.js

// Prompt for the Write Node. This node outputs raw markdown prose, not
// JSON, so the contract here is about structure and voice rather than
// a parseable shape.

/**
 * @param {{title: string, subtitle: string, tone: string, sections: string[]}} input
 * @returns {string}
 */
export function buildWritePrompt({ title, subtitle, tone, sections }) {
   const sectionList = sections.map((s) => `- ${s}`).join("\n");

   return `You are a skilled writer producing the full body of a blog post.

Title: "${title}"
Subtitle: "${subtitle}"
Tone: ${tone}

Write the full blog post in Markdown using exactly this structure:

1. A short introduction paragraph (no heading, 2-4 sentences) that hooks the
   reader and sets up why this topic matters.
2. One "## " heading for each of the following sections, in this order,
   each followed by 2-4 well-developed paragraphs:
${sectionList}
3. A closing section titled "## Takeaway" with a concise, concrete summary
   paragraph — not a generic "in conclusion" recap.

Rules:
- Match the tone: ${tone}.
- Do not include the blog title itself as a heading.
- Do not wrap the output in markdown code fences.
- Use plain Markdown only (headings, paragraphs, occasional bold/lists where natural).
- Return the markdown body only, nothing else.`;
}
