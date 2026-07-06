// backend/agent/state/blogState.js

// Shared State definition for the Blog Agent.
//
// This is the single object that flows through every node in the graph.
// Each node reads the slice it needs and returns a partial update; LangGraph
// merges that update into the shared state using the reducer defined below
// for each channel (default reducer = "last write wins", which is exactly
// what we want here since nodes run sequentially, not in parallel on the
// same key).

import { Annotation } from "@langchain/langgraph";

export const BlogState = Annotation.Root({
  // ---- Input -------------------------------------------------------------
  title: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),

  // ---- Produced by Plan Node ---------------------------------------------
  subtitle: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),
  tone: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),
  tags: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  sections: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),

  // ---- Produced by Write Node ---------------------------------------------
  markdown: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),

  // ---- Produced by Illustrate Node ---------------------------------------
  palette: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  eyebrow: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),
  imageUrl: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),

  // ---- Produced by Compose Node -------------------------------------------
  wordCount: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),
  readingTime: Annotation({
    reducer: (_, next) => next,
    default: () => undefined,
  }),

  // ---- Pipeline telemetry (for the visible workflow on the frontend) -----
  // Each node appends a status entry here so the frontend can render a
  // live "Plan -> Write -> Illustrate -> Compose" pipeline view.
  trace: Annotation({
    reducer: (curr = [], next) => curr.concat(next),
    default: () => [],
  }),
});

/**
 * Helper to build a single trace entry. Kept here so every node logs
 * telemetry in the exact same shape.
 *
 * @param {string} node
 * @param {"start"|"done"|"error"} status
 * @param {object} [extra]
 */
export function traceEntry(node, status, extra = {}) {
  return {
    node,
    status,
    timestamp: Date.now(),
    ...extra,
  };
}
