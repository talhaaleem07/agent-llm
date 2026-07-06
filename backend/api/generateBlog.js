// backend/api/generateBlog.js

// Framework-agnostic SSE stream builder.
// After the stream completes successfully, saves the result to the DB.

import { runBlogAgent } from "../agent/orchestrator/runBlogAgent.js";
import { saveGeneration } from "../db/queries.js";

function sseEncode(event) {
  return `data: ${JSON.stringify(event)}\n\n`;
}

/**
 * Builds a ReadableStream of SSE-formatted bytes from a blog title.
 * On successful completion, persists the result to Neon via Drizzle.
 *
 * @param {string} title
 * @returns {ReadableStream<Uint8Array>}
 */
export function createBlogSSEStream(title) {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const event of runBlogAgent(title)) {
          // For the final event, persist to DB first so we can attach the saved id.
          if (event.type === "final") {
            try {
              const saved = await saveGeneration(event.state);
              controller.enqueue(
                encoder.encode(sseEncode({ ...event, id: saved?.id ?? null }))
              );
            } catch (dbErr) {
              // DB failure must NOT kill the stream — the user already has
              // their blog. Log it and send the event without an id.
              console.error("[generateBlog] DB save failed:", dbErr.message);
              controller.enqueue(encoder.encode(sseEncode(event)));
            }
            continue;
          }

          controller.enqueue(encoder.encode(sseEncode(event)));
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(
            sseEncode({ type: "error", message: err.message || "Stream failed." })
          )
        );
      } finally {
        controller.close();
      }
    },
  });
}