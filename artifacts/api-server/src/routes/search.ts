import { Router } from "express";
import { ilike, and, or } from "drizzle-orm";
import { db, personsTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/persons", requireAuth, async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const surname = typeof req.query.surname === "string" ? req.query.surname : undefined;
  const village = typeof req.query.village === "string" ? req.query.village : undefined;
  const clan = typeof req.query.clan === "string" ? req.query.clan : undefined;
  const state = typeof req.query.state === "string" ? req.query.state : undefined;
  const country = typeof req.query.country === "string" ? req.query.country : undefined;
  const limit = typeof req.query.limit === "string" ? parseInt(req.query.limit) : 30;

  const conditions = [];
  if (q) {
    conditions.push(
      or(
        ilike(personsTable.firstName, `%${q}%`),
        ilike(personsTable.lastName, `%${q}%`),
        ilike(personsTable.village, `%${q}%`),
        ilike(personsTable.clan, `%${q}%`),
        ilike(personsTable.state, `%${q}%`),
      )!
    );
  }
  if (surname) conditions.push(ilike(personsTable.lastName, `%${surname}%`));
  if (village) conditions.push(ilike(personsTable.village, `%${village}%`));
  if (clan) conditions.push(ilike(personsTable.clan, `%${clan}%`));
  if (state) conditions.push(ilike(personsTable.state, `%${state}%`));
  if (country) conditions.push(ilike(personsTable.country, `%${country}%`));

  const persons = await db
    .select()
    .from(personsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit);

  res.json(persons);
});

export default router;
