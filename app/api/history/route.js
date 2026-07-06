// app/api/history/route.js

import { getAllGenerations } from "../../../backend/db/queries.js";

export async function GET() {
  try {
    const rows = await getAllGenerations();
    return Response.json(rows);
  } catch (err) {
    console.error("[GET /api/history]", err.message);
    return Response.json(
      { error: "Failed to fetch history." },
      { status: 500 }
    );
  }
}