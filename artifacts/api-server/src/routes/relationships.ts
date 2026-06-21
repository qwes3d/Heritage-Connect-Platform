import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, relationshipsTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const personId = typeof req.query.personId === "string" ? parseInt(req.query.personId) : undefined;

  const rels = await db
    .select()
    .from(relationshipsTable)
    .where(personId ? eq(relationshipsTable.personId, personId) : undefined)
    .limit(200);

  res.json(rels);
});

router.post("/", requireAuth, async (req, res) => {
  const [rel] = await db.insert(relationshipsTable).values(req.body).returning();
  res.status(201).json(rel);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [rel] = await db.delete(relationshipsTable).where(eq(relationshipsTable.id, id)).returning();
  if (!rel) { res.status(404).json({ error: "Relationship not found" }); return; }
  res.status(204).end();
});

export default router;
