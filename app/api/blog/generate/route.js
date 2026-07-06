// app/api/blog/generate/route.js

import { createBlogSSEStream } from "../../../../backend/api/generateBlog.js";

const MAX_TITLE_LENGTH = 200;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ type: "error", message: "Invalid JSON body." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const title = typeof body?.title === "string" ? body.title.trim() : "";

  if (!title) {
    return new Response(
      JSON.stringify({ type: "error", message: "A blog title is required." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (title.length > MAX_TITLE_LENGTH) {
    return new Response(
      JSON.stringify({
        type: "error",
        message: `Blog title is too long (${title.length} characters). Please keep it under ${MAX_TITLE_LENGTH}.`,
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const stream = createBlogSSEStream(title);

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
