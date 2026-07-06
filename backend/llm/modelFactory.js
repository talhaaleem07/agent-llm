// backend/llm/modelFactory.js

// Single entry point nodes use to get an LLM instance. Centralizing this
// means each node never imports a provider SDK directly, and per-node
// temperature tuning lives in one obvious place.

import { createGroqModel } from "./groq.js";

/**
 * Node-specific presets. Plan needs structure -> low temperature.
 * Write needs voice -> higher temperature. Illustrate just needs a
 * couple of hex codes and a short phrase -> low temperature.
 */
const PRESETS = {
  plan: { temperature: 0.4 },
  write: { temperature: 0.8 },
  illustrate: { temperature: 0.5 },
};

/**
 * @param {"plan"|"write"|"illustrate"} purpose
 * @returns {import("@langchain/groq").ChatGroq}
 */
export function getModel(purpose) {
  const preset = PRESETS[purpose] || {};
  return createGroqModel(preset);
}
