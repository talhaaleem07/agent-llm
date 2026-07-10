// backend/db/queries.js

// All DB operations in one place.
// Components and API routes never import drizzle directly.

import { getDb } from "./client.js";
import { generations } from "./schema.js";
import { desc, eq } from "drizzle-orm";

/**
 * Save a completed BlogState to the DB.
 * Called once after the agent stream finishes successfully.
 *
 * @param {import("../agent/state/blogState.js").BlogState} state
 * @returns {Promise<{ id: string }>}
 */
export async function saveGeneration(state) {
  const db = getDb();
  const [row] = await db
    .insert(generations)
    .values({
      title: state.title,
      subtitle: state.subtitle ?? null,
      tone: state.tone ?? null,
      tags: state.tags ?? [],
      sections: state.sections ?? [],
      markdown: state.markdown ?? null,
      palette: state.palette ?? [],
      eyebrow: state.eyebrow ?? null,
      imageUrl: state.imageUrl ?? null,
      wordCount: state.wordCount ?? null,
      readingTime: state.readingTime ?? null,
    })
    .returning({ id: generations.id });

  return row;
}

/**
 * Fetch all past generations, newest first.
 * Returns only summary fields (no markdown) for the history list.
 *
 * @returns {Promise<Array>}
 */
export async function getAllGenerations() {
  const db = getDb();
  return db
    .select({
      id: generations.id,
      title: generations.title,
      subtitle: generations.subtitle,
      tone: generations.tone,
      tags: generations.tags,
      eyebrow: generations.eyebrow,
      imageUrl: generations.imageUrl,
      wordCount: generations.wordCount,
      readingTime: generations.readingTime,
      createdAt: generations.createdAt,
    })
    .from(generations)
    .orderBy(desc(generations.createdAt));
}

/**
 * Fetch one full generation by ID (includes markdown).
 *
 * @param {string} id
 * @returns {Promise<object|null>}
 */
export async function getGenerationById(id) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(generations)
    .where(eq(generations.id, id))
    .limit(1);

  return row ?? null;
}

/**
 * Delete one generation by ID.
 *
 * @param {string} id
 * @returns {Promise<{ id: string } | null>} the deleted row's id, or null if it didn't exist
 */
export async function deleteGeneration(id) {
  const db = getDb();
  const [row] = await db
    .delete(generations)
    .where(eq(generations.id, id))
    .returning({ id: generations.id });

  return row ?? null;
}