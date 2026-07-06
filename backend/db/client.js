// backend/db/client.js

// Single Drizzle + Neon client instance shared across the app.
// Neon's serverless driver works in Next.js edge and Node runtimes.

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Add it to your .env.local file.");
}

const sql = neon(process.env.DATABASE_URL);

export const db = drizzle(sql, { schema });