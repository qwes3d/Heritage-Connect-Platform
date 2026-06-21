import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const relationshipsTable = pgTable("relationships", {
  id: serial("id").primaryKey(),
  personId: integer("person_id").notNull(),
  relatedPersonId: integer("related_person_id").notNull(),
  relationshipType: text("relationship_type").notNull(),
  marriageDate: text("marriage_date"),
  divorceDate: text("divorce_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRelationshipSchema = createInsertSchema(relationshipsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertRelationship = z.infer<typeof insertRelationshipSchema>;
export type Relationship = typeof relationshipsTable.$inferSelect;
