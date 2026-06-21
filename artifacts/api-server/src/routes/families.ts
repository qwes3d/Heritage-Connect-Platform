import { Router } from "express";
import { eq, ilike, and, sql } from "drizzle-orm";
import { db, familiesTable, familyMembersTable, personsTable, eventsTable, mediaTable } from "@workspace/db";
import { requireAuth, getClerkUserId } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const families = await db.select().from(familiesTable).limit(100);
  res.json(families);
});

router.post("/", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);
  const [family] = await db
    .insert(familiesTable)
    .values({ ...req.body, createdByUserId: userId })
    .returning();
  await db.insert(familyMembersTable).values({ familyId: family.id, clerkUserId: userId, role: "admin" });
  res.status(201).json(family);
});

router.get("/search", requireAuth, async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const surname = typeof req.query.surname === "string" ? req.query.surname : undefined;
  const village = typeof req.query.village === "string" ? req.query.village : undefined;
  const country = typeof req.query.country === "string" ? req.query.country : undefined;

  const conditions = [];
  if (q) conditions.push(ilike(familiesTable.name, `%${q}%`));
  if (surname) conditions.push(ilike(familiesTable.surname, `%${surname}%`));
  if (village) conditions.push(ilike(familiesTable.originVillage, `%${village}%`));
  if (country) conditions.push(ilike(familiesTable.originCountry, `%${country}%`));

  const families = await db
    .select()
    .from(familiesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(50);

  res.json(families);
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [family] = await db.select().from(familiesTable).where(eq(familiesTable.id, id));
  if (!family) { res.status(404).json({ error: "Family not found" }); return; }
  res.json(family);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [family] = await db.update(familiesTable).set(req.body).where(eq(familiesTable.id, id)).returning();
  if (!family) { res.status(404).json({ error: "Family not found" }); return; }
  res.json(family);
});

router.post("/:id/join", requireAuth, async (req, res) => {
  const familyId = parseInt(String(req.params.id));
  const userId = getClerkUserId(req);
  const { personId, role = "member" } = req.body as { personId?: number; role?: string };
  const [member] = await db
    .insert(familyMembersTable)
    .values({ familyId, clerkUserId: userId, personId, role })
    .onConflictDoNothing()
    .returning();
  res.status(201).json(member || { familyId, clerkUserId: userId, role });
});

router.get("/:id/members", requireAuth, async (req, res) => {
  const familyId = parseInt(String(req.params.id));
  const members = await db
    .select({
      id: familyMembersTable.id,
      familyId: familyMembersTable.familyId,
      clerkUserId: familyMembersTable.clerkUserId,
      role: familyMembersTable.role,
      joinedAt: familyMembersTable.joinedAt,
      personId: personsTable.id,
      firstName: personsTable.firstName,
      lastName: personsTable.lastName,
      photoUrl: personsTable.photoUrl,
    })
    .from(familyMembersTable)
    .leftJoin(personsTable, eq(familyMembersTable.personId, personsTable.id))
    .where(eq(familyMembersTable.familyId, familyId));
  res.json(members);
});

router.get("/:id/stats", requireAuth, async (req, res) => {
  const familyId = parseInt(String(req.params.id));

  const [personCount] = await db.select({ count: sql<number>`count(*)` }).from(personsTable).where(eq(personsTable.familyId, familyId));
  const [memberCount] = await db.select({ count: sql<number>`count(*)` }).from(familyMembersTable).where(eq(familyMembersTable.familyId, familyId));
  const [eventCount] = await db.select({ count: sql<number>`count(*)` }).from(eventsTable).where(eq(eventsTable.familyId, familyId));
  const [mediaCount] = await db.select({ count: sql<number>`count(*)` }).from(mediaTable).where(eq(mediaTable.familyId, familyId));

  res.json({
    familyId,
    personCount: Number(personCount?.count ?? 0),
    memberCount: Number(memberCount?.count ?? 0),
    eventCount: Number(eventCount?.count ?? 0),
    mediaCount: Number(mediaCount?.count ?? 0),
  });
});

export default router;
