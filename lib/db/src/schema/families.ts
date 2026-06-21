import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const familiesTable = pgTable("families", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  surname: text("surname"),
  description: text("description"),
  originVillage: text("origin_village"),
  originKindred: text("origin_kindred"),
  originClan: text("origin_clan"),
  originLga: text("origin_lga"),
  originState: text("origin_state"),
  originCountry: text("origin_country"),
  coverPhotoUrl: text("cover_photo_url"),
  isPublic: boolean("is_public").notNull().default(true),
  createdByUserId: text("created_by_user_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const familyMembersTable = pgTable("family_members", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull(),
  clerkUserId: text("clerk_user_id").notNull(),
  personId: integer("person_id"),
  role: text("role").notNull().default("member"),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFamilySchema = createInsertSchema(familiesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertFamily = z.infer<typeof insertFamilySchema>;
export type Family = typeof familiesTable.$inferSelect;

export const insertFamilyMemberSchema = createInsertSchema(familyMembersTable).omit({
  id: true,
  joinedAt: true,
});
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type FamilyMember = typeof familyMembersTable.$inferSelect;
