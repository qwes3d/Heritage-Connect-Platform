import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, eventsTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const familyId = typeof req.query.familyId === "string" ? parseInt(req.query.familyId) : undefined;
  const personId = typeof req.query.personId === "string" ? parseInt(req.query.personId) : undefined;

  const conditions = [];
  if (familyId) conditions.push(eq(eventsTable.familyId, familyId));
  if (personId) conditions.push(eq(eventsTable.personId, personId));

  const events = await db
    .select()
    .from(eventsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(100);

  res.json(events);
});

router.post("/", requireAuth, async (req, res) => {
  const [event] = await db.insert(eventsTable).values(req.body).returning();
  res.status(201).json(event);
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.json(event);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [event] = await db.update(eventsTable).set(req.body).where(eq(eventsTable.id, id)).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.json(event);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [event] = await db.delete(eventsTable).where(eq(eventsTable.id, id)).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.status(204).end();
});

export default router;
