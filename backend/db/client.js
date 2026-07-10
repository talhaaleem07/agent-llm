// backend/db/client.js

// Lazily create the Drizzle + Neon client only when a DB operation is needed.
// This avoids crashing the app at import time if the environment is incomplete.

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

let dbInstance = null;
let dbError = null;

export function getDb() {
  if (dbError) {
    throw dbError;
  }

  if (!process.env.DATABASE_URL) {
    dbError = new Error("DATABASE_URL is missing. Add it to your .env.local file.");
    throw dbError;
  }

  if (!dbInstance) {
    const sql = neon(process.env.DATABASE_URL);
    dbInstance = drizzle(sql, { schema });
  }

  return dbInstance;
}