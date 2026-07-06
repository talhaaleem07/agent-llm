// backend/agent/nodes/planNode.js

import { z } from "zod";
import { getModel } from "../../llm/modelFactory.js";
import { buildPlanPrompt } from "../prompts/planPrompt.js";
import { extractJson } from "../../utils/extractJson.js";
import { traceEntry } from "../state/blogState.js";

const planSchema = z.object({
  subtitle: z.string().min(1),
  tone: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  sections: z.array(z.string().min(1)).min(1),
});

export async function planNode(state) {
  const model = getModel("plan");
  const prompt = buildPlanPrompt(state.title);
  const response = await model.invoke(prompt);
  const raw = response?.content?.toString?.() ?? String(response?.content ?? "");

  let parsed;
  try { parsed = extractJson(raw); }
  catch (err) { throw new Error(`Plan node: failed to parse JSON. ${err.message}`); }

  const result = planSchema.safeParse(parsed);
  if (!result.success) throw new Error(`Plan node: validation failed. ${result.error.message}`);

  return {
    subtitle: result.data.subtitle,
    tone: result.data.tone,
    tags: result.data.tags,
    sections: result.data.sections,
    trace: [traceEntry("plan", "done", { tone: result.data.tone })],
  };
}