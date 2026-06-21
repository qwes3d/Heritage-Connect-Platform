import { Router } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, personsTable, familiesTable, familyMembersTable, eventsTable, mediaTable, relationshipsTable } from "@workspace/db";
import { requireAuth, getClerkUserId } from "../lib/auth";

const router = Router();

router.get("/summary", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);

  const [totalFamilies] = await db
    .select({ count: sql<number>`count(*)` })
    .from(familiesTable);

  const [totalPersons] = await db
    .select({ count: sql<number>`count(*)` })
    .from(personsTable);

  const [totalMedia] = await db
    .select({ count: sql<number>`count(*)` })
    .from(mediaTable);

  const [totalEvents] = await db
    .select({ count: sql<number>`count(*)` })
    .from(eventsTable);

  const userFamilies = await db
    .select({
      id: familiesTable.id,
      name: familiesTable.name,
      surname: familiesTable.surname,
      originVillage: familiesTable.originVillage,
      originState: familiesTable.originState,
      coverPhotoUrl: familiesTable.coverPhotoUrl,
      isPublic: familiesTable.isPublic,
      createdAt: familiesTable.createdAt,
    })
    .from(familiesTable)
    .innerJoin(familyMembersTable, eq(familyMembersTable.familyId, familiesTable.id))
    .where(eq(familyMembersTable.clerkUserId, userId))
    .limit(10);

  res.json({
    totalFamilies: Number(totalFamilies?.count ?? 0),
    totalPersons: Number(totalPersons?.count ?? 0),
    totalMedia: Number(totalMedia?.count ?? 0),
    totalEvents: Number(totalEvents?.count ?? 0),
    pendingMatches: 0,
    families: userFamilies,
  });
});

router.get("/activity", requireAuth, async (req, res) => {
  const recentPersons = await db
    .select({
      id: personsTable.id,
      type: sql<string>`'person'`,
      title: sql<string>`concat(${personsTable.firstName}, ' ', ${personsTable.lastName})`,
      description: personsTable.bio,
      createdAt: personsTable.createdAt,
    })
    .from(personsTable)
    .orderBy(desc(personsTable.createdAt))
    .limit(5);

  const recentEvents = await db
    .select({
      id: eventsTable.id,
      type: sql<string>`'event'`,
      title: eventsTable.title,
      description: eventsTable.description,
      createdAt: eventsTable.createdAt,
    })
    .from(eventsTable)
    .orderBy(desc(eventsTable.createdAt))
    .limit(5);

  const recentMedia = await db
    .select({
      id: mediaTable.id,
      type: sql<string>`'media'`,
      title: mediaTable.title,
      description: mediaTable.description,
      createdAt: mediaTable.createdAt,
    })
    .from(mediaTable)
    .orderBy(desc(mediaTable.createdAt))
    .limit(5);

  const activity = [
    ...recentPersons,
    ...recentEvents,
    ...recentMedia,
  ].sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 15);

  res.json(activity);
});

export default router;
