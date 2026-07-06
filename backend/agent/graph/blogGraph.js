// backend/agent/graph/blogGraph.js

// backend/agent/graph/blogGraph.js
//
// Each pipeline step is split into two graph nodes:
//   "{name}_start" — writes a "start" trace entry immediately, no LLM
//   "{name}"       — runs the actual node function (LLM call)
//
// This gives streamMode "updates" two separate chunks per node:
//   chunk 1: { plan_start: { trace: [{ status: "start" }] } }   ← frontend: running
//   chunk 2: { plan:       { subtitle, tone, trace: [{ status: "done" }] } } ← frontend: done

import { StateGraph, START, END, Send } from "@langchain/langgraph";
import { BlogState, traceEntry } from "../state/blogState.js";
import { planNode } from "../nodes/planNode.js";
import { writeNode } from "../nodes/writeNode.js";
import { illustrateNode } from "../nodes/illustrateNode.js";
import { composeNode } from "../nodes/composeNode.js";

// Starter node factory — just writes { trace: [start entry] }
function makeStartNode(name) {
  return async () => ({
    trace: [traceEntry(name, "start")],
  });
}

// Error wrapper for the actual worker node
function withErrorTrace(name, fn) {
  return async (state) => {
    try {
      return await fn(state);
    } catch (err) {
      return {
        trace: [traceEntry(name, "error", { message: err.message })],
      };
    }
  };
}

function routeAfterPlan(state) {
  const planFailed =
    !state.sections?.length ||
    state.trace?.some((t) => t.node === "plan" && t.status === "error");

  if (planFailed) return END;

  return [new Send("write_start", state), new Send("illustrate_start", state)];
}

export function buildBlogGraph() {
  const graph = new StateGraph(BlogState)
    // plan
    .addNode("plan_start", makeStartNode("plan"))
    .addNode("plan", withErrorTrace("plan", planNode))
    .addEdge(START, "plan_start")
    .addEdge("plan_start", "plan")
    .addConditionalEdges("plan", routeAfterPlan, ["write_start", "illustrate_start", END])

    // write
    .addNode("write_start", makeStartNode("write"))
    .addNode("write", withErrorTrace("write", writeNode))
    .addEdge("write_start", "write")
    .addEdge("write", "compose_start")

    // illustrate
    .addNode("illustrate_start", makeStartNode("illustrate"))
    .addNode("illustrate", withErrorTrace("illustrate", illustrateNode))
    .addEdge("illustrate_start", "illustrate")
    .addEdge("illustrate", "compose_start")

    // compose
    .addNode("compose_start", makeStartNode("compose"))
    .addNode("compose", withErrorTrace("compose", composeNode))
    .addEdge("compose_start", "compose")
    .addEdge("compose", END);

  return graph.compile();
}