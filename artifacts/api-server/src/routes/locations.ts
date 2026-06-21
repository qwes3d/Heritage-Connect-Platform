import { Router } from "express";
import { eq, ilike } from "drizzle-orm";
import { db, locationsTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const locations = await db
    .select()
    .from(locationsTable)
    .where(search ? ilike(locationsTable.name, `%${search}%`) : undefined)
    .limit(100);

  res.json(locations);
});

router.post("/", requireAuth, async (req, res) => {
  const [location] = await db
    .insert(locationsTable)
    .values(req.body)
    .returning();
  res.status(201).json(location);
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [location] = await db
    .select()
    .from(locationsTable)
    .where(eq(locationsTable.id, id));

  if (!location) {
    res.status(404).json({ error: "Location not found" });
    return;
  }
  res.json(location);
});

export default router;
