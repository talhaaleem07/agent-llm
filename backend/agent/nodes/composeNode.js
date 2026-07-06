// backend/agent/nodes/composeNode.js

import { countWords, estimateReadingTime } from "../../utils/readingTime.js";
import { traceEntry } from "../state/blogState.js";

export async function composeNode(state) {
  if (!state.markdown) throw new Error("Compose node: missing markdown from Write node.");

  const wordCount = countWords(state.markdown);
  const readingTime = estimateReadingTime(wordCount);

  return {
    wordCount,
    readingTime,
    trace: [traceEntry("compose", "done", { wordCount, readingTime })],
  };
}