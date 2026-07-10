// app/api/history/[id]/route.js

// GET /api/history/:id
// Returns one full generation including markdown.

import { getGenerationById, deleteGeneration } from "../../../../backend/db/queries.js";

export async function GET(request, { params }) {
  const { id } = await params;

  if (!id || typeof id !== "string" || !id.trim()) {
    return Response.json({ error: "Invalid id." }, { status: 400 });
  }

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

export async function DELETE(request, { params }) {
  const { id } = await params;

  if (!id || typeof id !== "string" || !id.trim()) {
    return Response.json({ error: "Invalid id." }, { status: 400 });
  }

  try {
    const deleted = await deleteGeneration(id);

    if (!deleted) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }

    return Response.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("[DELETE /api/history/:id]", err.message);
    return Response.json(
      { error: "Failed to delete generation." },
      { status: 500 }
    );
  }
}