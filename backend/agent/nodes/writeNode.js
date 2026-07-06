// backend/agent/nodes/writeNode.js

import { getModel } from "../../llm/modelFactory.js";
import { buildWritePrompt } from "../prompts/writePrompt.js";
import { traceEntry } from "../state/blogState.js";

export async function writeNode(state) {
  const { title, subtitle, tone, sections } = state;
  if (!subtitle || !tone || !sections?.length) {
    throw new Error("Write node: missing required input from Plan node.");
  }

  const model = getModel("write");
  const prompt = buildWritePrompt({ title, subtitle, tone, sections });
  const response = await model.invoke(prompt);
  const markdown = (response?.content?.toString?.() ?? String(response?.content ?? "")).trim();

  if (!markdown) throw new Error("Write node: model returned empty content.");

  return {
    markdown,
    trace: [traceEntry("write", "done", { length: markdown.length })],
  };
}