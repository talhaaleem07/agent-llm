// app/api/history/[id]/route.js
//
// GET /api/history/:id
// Returns one full generation including markdown.

import { getGenerationById } from "../../../../backend/db/queries.js";

export async function GET(request, { params }) {
  const { id } = await params;

  try {
    const row = await getGenerationById(id);

    if (!row) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }

    return Response.json(row);
  } catch (err) {
    console.error("[GET /api/history/:id]", err.message);
    return Response.json(
      { error: "Failed to fetch generation." },
      { status: 500 }
    );
  }
}