import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const locationsTable = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // village, kindred, clan, autonomous_community, lga, state, country
  parentId: integer("parent_id"),
  description: text("description"),
});

export const insertLocationSchema = createInsertSchema(locationsTable).omit({
  id: true,
});
export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locationsTable.$inferSelect;
