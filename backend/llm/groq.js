// backend/llm/groq.js

// Thin wrapper around LangChain's Groq chat model. This is the only file
// that knows the Groq SDK exists — everything else talks to "a model"
// through modelFactory.js, so swapping providers later (OpenAI, Gemini,
// etc.) never touches node code.

import { ChatGroq } from "@langchain/groq";

/**
 * @param {object} [options]
 * @param {string} [options.model] - Groq model name.
 * @param {number} [options.temperature]
 * @returns {ChatGroq}
 */
export function createGroqModel(options = {}) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is missing. Add it to your .env.local file."
    );
  }

  return new ChatGroq({
    apiKey,
    model: options.model || process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: options.temperature ?? 0.7,
  });
}
