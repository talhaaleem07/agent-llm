// backend/agent/orchestrator/runBlogAgent.js

import { buildBlogGraph } from "../graph/blogGraph.js";

let cachedGraph = null;

function getGraph() {
  if (!cachedGraph) cachedGraph = buildBlogGraph();
  return cachedGraph;
}

export async function* runBlogAgent(title) {
  if (!title || !title.trim()) {
    yield { type: "error", message: "A blog title is required." };
    return;
  }

  const graph = getGraph();
  let finalState = null;

  try {
    // streamMode "updates" emits { nodeName: partialStateUpdate } as soon
    // as each node writes to state — before the next node starts.
    // This means "start" and "done" trace entries arrive as separate chunks.
    const stream = await graph.stream(
      { title: title.trim() },
      { streamMode: "updates" }
    );

    // We accumulate state manually since "updates" only gives us deltas.
    const accumulatedState = { title: title.trim(), trace: [] };

    for await (const chunk of stream) {
      // chunk shape: { nodeName: { field: value, trace: [...] } }
      for (const [nodeName, update] of Object.entries(chunk)) {
        // Merge update into accumulated state
        for (const [key, value] of Object.entries(update)) {
          if (key === "trace" && Array.isArray(value)) {
            accumulatedState.trace = [
              ...(accumulatedState.trace || []),
              ...value,
            ];
          } else {
            accumulatedState[key] = value;
          }
        }

        // Emit each new trace entry as a discrete node event
        const newEntries = update.trace || [];
        for (const entry of newEntries) {
          yield {
            type: "node",
            node: entry.node,
            status: entry.status,
            payload: entry,
          };
        }
      }

      finalState = { ...accumulatedState };
    }

    if (!finalState) {
      yield { type: "error", message: "Agent produced no output." };
      return;
    }

    const hadError = (finalState.trace || []).some((t) => t.status === "error");
    if (hadError || !finalState.markdown) {
      const errorEntry = (finalState.trace || []).find((t) => t.status === "error");
      yield {
        type: "error",
        message: errorEntry?.message || "Blog generation failed.",
      };
      return;
    }

    yield { type: "final", state: finalState };

  } catch (err) {
    yield { type: "error", message: err.message || "Unexpected agent failure." };
  }
}

export async function runBlogAgentOnce(title) {
  let finalState = null;
  let error = null;

  for await (const event of runBlogAgent(title)) {
    if (event.type === "final") finalState = event.state;
    if (event.type === "error") error = event.message;
  }

  if (error) throw new Error(error);
  return finalState;
}