import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mediaTable = pgTable("media", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id"),
  personId: integer("person_id"),
  eventId: integer("event_id"),
  mediaType: text("media_type").notNull(), // photo, video, document, audio
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  title: text("title"),
  description: text("description"),
  takenDate: text("taken_date"),
  uploadedByUserId: text("uploaded_by_user_id").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  s3Key: text("s3_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMediaSchema = createInsertSchema(mediaTable).omit({
  id: true,
  createdAt: true,
});
export type InsertMedia = z.infer<typeof insertMediaSchema>;
export type Media = typeof mediaTable.$inferSelect;
