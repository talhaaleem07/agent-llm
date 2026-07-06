// backend/db/schema.js

// Drizzle table definition for blog generations.
// One row = one completed blog generation.

import { pgTable, uuid, text, integer, timestamp } from "drizzle-orm/pg-core";

export const generations = pgTable("generations", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  tone: text("tone"),
  tags: text("tags").array(),
  sections: text("sections").array(),
  markdown: text("markdown"),
  palette: text("palette").array(),
  eyebrow: text("eyebrow"),
  imageUrl: text("image_url"),
  wordCount: integer("word_count"),
  readingTime: integer("reading_time"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});