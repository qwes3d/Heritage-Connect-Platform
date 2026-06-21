import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const personsTable = pgTable("persons", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id"),
  familyId: integer("family_id"),
  firstName: text("first_name").notNull(),
  middleName: text("middle_name"),
  lastName: text("last_name").notNull(),
  maidenName: text("maiden_name"),
  gender: text("gender"),
  birthDate: text("birth_date"),
  deathDate: text("death_date"),
  birthPlace: text("birth_place"),
  village: text("village"),
  kindred: text("kindred"),
  clan: text("clan"),
  autonomousCommunity: text("autonomous_community"),
  lga: text("lga"),
  state: text("state"),
  country: text("country"),
  bio: text("bio"),
  occupation: text("occupation"),
  photoUrl: text("photo_url"),
  isAlive: boolean("is_alive").notNull().default(true),
  searchVector: text("search_vector"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPersonSchema = createInsertSchema(personsTable).omit({
  id: true,
  searchVector: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertPerson = z.infer<typeof insertPersonSchema>;
export type Person = typeof personsTable.$inferSelect;
