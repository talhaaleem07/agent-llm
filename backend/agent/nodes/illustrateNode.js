// backend/agent/nodes/illustrateNode.js

import { z } from "zod";
import { getModel } from "../../llm/modelFactory.js";
import { buildIllustratePrompt, buildImagePrompt } from "../prompts/illustratePrompt.js";
import { extractJson } from "../../utils/extractJson.js";
import { generateImage } from "../../llm/fal.js";
import { traceEntry } from "../state/blogState.js";

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

const illustrateSchema = z.object({
  palette: z.array(z.string().regex(HEX_RE, "Invalid hex color")).min(2).max(4),
  eyebrow: z.string().min(1),
});

export async function illustrateNode(state) {
  const model = getModel("illustrate");

  // Run LLM (palette/eyebrow) and fal.ai (image) at the same time.
  // generateImage returns null on any failure — the blog still renders
  // without an image using the gradient fallback in HeroImage.
  const [llmResponse, imageUrl] = await Promise.all([
    model.invoke(buildIllustratePrompt({ title: state.title, tone: state.tone })),
    generateImage(buildImagePrompt({ title: state.title, tone: state.tone })),
  ]);

  const raw = llmResponse?.content?.toString?.() ?? String(llmResponse?.content ?? "");

  let parsed;
  try { parsed = extractJson(raw); }
  catch (err) { throw new Error(`Illustrate node: failed to parse JSON. ${err.message}`); }

  const result = illustrateSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`Illustrate node: validation failed. ${result.error.message}`);
  }

  return {
    palette: result.data.palette,
    eyebrow: result.data.eyebrow,
    imageUrl: imageUrl ?? null,   // null is fine — HeroImage shows gradient fallback
    trace: [traceEntry("illustrate", "done", { eyebrow: result.data.eyebrow, hasImage: !!imageUrl })],
  };
}