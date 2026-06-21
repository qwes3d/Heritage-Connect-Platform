import { Router } from "express";
import { eq, ne, sql } from "drizzle-orm";
import { db, personsTable, relationshipsTable } from "@workspace/db";
import type { Person } from "@workspace/db";
import { requireAuth } from "../lib/auth";

const router = Router();

function computeConfidence(a: Person, b: Person): number {
  let score = 0;
  if (a.lastName && b.lastName && a.lastName === b.lastName) score += 30;
  if (a.village && b.village && a.village === b.village) score += 25;
  if (a.clan && b.clan && a.clan === b.clan) score += 20;
  if (a.state && b.state && a.state === b.state) score += 10;
  if (a.kindred && b.kindred && a.kindred === b.kindred) score += 15;
  return Math.min(score, 100);
}

function matchReasons(a: Person, b: Person): string[] {
  const reasons: string[] = [];
  if (a.lastName && b.lastName && a.lastName === b.lastName) reasons.push(`Shared surname: ${a.lastName}`);
  if (a.village && b.village && a.village === b.village) reasons.push(`Same village: ${a.village}`);
  if (a.clan && b.clan && a.clan === b.clan) reasons.push(`Same clan: ${a.clan}`);
  if (a.state && b.state && a.state === b.state) reasons.push(`Same state: ${a.state}`);
  if (a.kindred && b.kindred && a.kindred === b.kindred) reasons.push(`Same kindred: ${a.kindred}`);
  return reasons;
}

function guessRelationshipType(a: Person, b: Person): string {
  const aYear = a.birthDate ? parseInt(String(a.birthDate).slice(0, 4)) : null;
  const bYear = b.birthDate ? parseInt(String(b.birthDate).slice(0, 4)) : null;
  if (aYear && bYear) {
    const diff = Math.abs(aYear - bYear);
    if (diff < 5) return "sibling";
    if (diff >= 20 && diff < 45) return aYear < bYear ? "parent" : "child";
    if (diff >= 45) return aYear < bYear ? "grandparent" : "grandchild";
  }
  return "cousin";
}

router.get("/matches", requireAuth, async (req, res) => {
  const personId = typeof req.query.personId === "string" ? req.query.personId : undefined;
  const limit = typeof req.query.limit === "string" ? parseInt(req.query.limit) : 10;

  if (!personId) { res.status(400).json({ error: "personId is required" }); return; }

  const pid = parseInt(personId);
  const [target] = await db.select().from(personsTable).where(eq(personsTable.id, pid));
  if (!target) { res.status(404).json({ error: "Person not found" }); return; }

  const existing = await db
    .select({ relatedPersonId: relationshipsTable.relatedPersonId })
    .from(relationshipsTable)
    .where(eq(relationshipsTable.personId, pid));

  const existingIds = new Set(existing.map((r) => r.relatedPersonId));
  existingIds.add(pid);

  const candidates = await db
    .select()
    .from(personsTable)
    .where(ne(personsTable.id, pid))
    .limit(200);

  const matches = candidates
    .filter((c) => !existingIds.has(c.id))
    .map((c) => ({
      id: `${pid}-${c.id}`,
      candidatePerson: c,
      targetPerson: target,
      confidenceScore: computeConfidence(target, c),
      matchReasons: matchReasons(target, c),
      suggestedRelationshipType: guessRelationshipType(target, c),
    }))
    .filter((m) => m.confidenceScore >= 20)
    .sort((a, b) => b.confidenceScore - a.confidenceScore)
    .slice(0, limit);

  res.json(matches);
});

router.post("/confirm", requireAuth, async (req, res) => {
  const { matchId, action, personId, relatedPersonId, relationshipType } = req.body as {
    matchId: string;
    action: string;
    personId: number;
    relatedPersonId: number;
    relationshipType?: string;
  };

  if (action === "confirm" && relationshipType) {
    const [rel] = await db
      .insert(relationshipsTable)
      .values({ personId, relatedPersonId, relationshipType })
      .returning();
    res.json({ success: true, relationship: rel });
  } else {
    res.json({ success: true, action: "dismissed", matchId });
  }
});

export default router;
