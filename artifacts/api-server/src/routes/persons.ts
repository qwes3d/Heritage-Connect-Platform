import { Router } from "express";
import { eq, ilike, and, or, sql } from "drizzle-orm";
import { db, personsTable, relationshipsTable } from "@workspace/db";
import { requireAuth, getClerkUserId } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const familyId = typeof req.query.familyId === "string" ? parseInt(req.query.familyId) : undefined;
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const limit = typeof req.query.limit === "string" ? parseInt(req.query.limit) : 50;
  const offset = typeof req.query.offset === "string" ? parseInt(req.query.offset) : 0;

  const conditions = [];
  if (familyId) conditions.push(eq(personsTable.familyId, familyId));
  if (search) {
    conditions.push(
      or(
        ilike(personsTable.firstName, `%${search}%`),
        ilike(personsTable.lastName, `%${search}%`),
        ilike(personsTable.village, `%${search}%`),
      )!
    );
  }

  const persons = await db
    .select()
    .from(personsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit)
    .offset(offset);

  res.json(persons);
});

router.post("/", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);
  const [person] = await db
    .insert(personsTable)
    .values({ ...req.body, clerkUserId: userId })
    .returning();
  res.status(201).json(person);
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [person] = await db.select().from(personsTable).where(eq(personsTable.id, id));
  if (!person) { res.status(404).json({ error: "Person not found" }); return; }
  res.json(person);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [person] = await db.update(personsTable).set(req.body).where(eq(personsTable.id, id)).returning();
  if (!person) { res.status(404).json({ error: "Person not found" }); return; }
  res.json(person);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [person] = await db.delete(personsTable).where(eq(personsTable.id, id)).returning();
  if (!person) { res.status(404).json({ error: "Person not found" }); return; }
  res.status(204).end();
});

router.get("/:id/ancestors", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const ancestors = await db.execute(sql`
    WITH RECURSIVE ancestor_cte AS (
      SELECT p.id, p.first_name, p.last_name, p.maiden_name, p.birth_date, p.death_date, p.photo_url, p.gender, p.village, r.relationship_type, 0 as generation
      FROM persons p
      INNER JOIN relationships r ON r.person_id = ${id} AND r.related_person_id = p.id
      WHERE r.relationship_type = 'parent'
      UNION ALL
      SELECT p.id, p.first_name, p.last_name, p.maiden_name, p.birth_date, p.death_date, p.photo_url, p.gender, p.village, r.relationship_type, cte.generation + 1
      FROM persons p
      INNER JOIN relationships r ON r.related_person_id = p.id
      INNER JOIN ancestor_cte cte ON cte.id = r.person_id
      WHERE r.relationship_type = 'parent'
    )
    SELECT DISTINCT * FROM ancestor_cte ORDER BY generation LIMIT 200
  `);
  res.json(ancestors.rows);
});

router.get("/:id/descendants", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const descendants = await db.execute(sql`
    WITH RECURSIVE descendant_cte AS (
      SELECT p.id, p.first_name, p.last_name, p.maiden_name, p.birth_date, p.death_date, p.photo_url, p.gender, p.village, r.relationship_type, 0 as generation
      FROM persons p
      INNER JOIN relationships r ON r.related_person_id = ${id} AND r.person_id = p.id
      WHERE r.relationship_type = 'parent'
      UNION ALL
      SELECT p.id, p.first_name, p.last_name, p.maiden_name, p.birth_date, p.death_date, p.photo_url, p.gender, p.village, r.relationship_type, cte.generation + 1
      FROM persons p
      INNER JOIN relationships r ON r.person_id = p.id
      INNER JOIN descendant_cte cte ON cte.id = r.related_person_id
      WHERE r.relationship_type = 'parent'
    )
    SELECT DISTINCT * FROM descendant_cte ORDER BY generation LIMIT 200
  `);
  res.json(descendants.rows);
});

router.get("/:id/relatives", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const rels = await db
    .select({
      id: personsTable.id,
      firstName: personsTable.firstName,
      lastName: personsTable.lastName,
      photoUrl: personsTable.photoUrl,
      birthDate: personsTable.birthDate,
      deathDate: personsTable.deathDate,
      gender: personsTable.gender,
      relationshipType: relationshipsTable.relationshipType,
    })
    .from(personsTable)
    .innerJoin(
      relationshipsTable,
      or(
        and(eq(relationshipsTable.personId, id), eq(relationshipsTable.relatedPersonId, personsTable.id)),
        and(eq(relationshipsTable.relatedPersonId, id), eq(relationshipsTable.personId, personsTable.id)),
      )!
    )
    .limit(100);

  const grouped: Record<string, typeof rels> = {};
  for (const rel of rels) {
    const type = rel.relationshipType || "other";
    if (!grouped[type]) grouped[type] = [];
    grouped[type].push(rel);
  }
  res.json({ personId: id, groups: grouped });
});

router.get("/:id/tree", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));

  const nodesResult = await db.execute(sql`
    WITH RECURSIVE tree_cte AS (
      SELECT p.id, p.first_name, p.last_name, p.maiden_name, p.birth_date, p.death_date, p.photo_url, p.gender, p.village, 0 as depth
      FROM persons p WHERE p.id = ${id}
      UNION
      SELECT p.id, p.first_name, p.last_name, p.maiden_name, p.birth_date, p.death_date, p.photo_url, p.gender, p.village, cte.depth + 1
      FROM persons p
      INNER JOIN relationships r ON (r.person_id = cte.id OR r.related_person_id = cte.id)
        AND (r.person_id = p.id OR r.related_person_id = p.id)
        AND p.id != cte.id
      INNER JOIN tree_cte cte ON TRUE
      WHERE cte.depth < 4
    )
    SELECT DISTINCT * FROM tree_cte LIMIT 100
  `);

  const edges = await db
    .select()
    .from(relationshipsTable)
    .where(or(eq(relationshipsTable.personId, id), eq(relationshipsTable.relatedPersonId, id))!);

  const nodes = nodesResult.rows.map((row: Record<string, unknown>) => ({
    id: String(row.id),
    type: "personNode",
    data: {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      maidenName: row.maiden_name,
      birthDate: row.birth_date,
      deathDate: row.death_date,
      photoUrl: row.photo_url,
      gender: row.gender,
      village: row.village,
    },
    position: { x: 0, y: 0 },
  }));

  const edgeList = edges.map((e) => ({
    id: `e-${e.id}`,
    source: String(e.personId),
    target: String(e.relatedPersonId),
    label: e.relationshipType,
    type: e.relationshipType,
  }));

  res.json({ nodes, edges: edgeList });
});

export default router;
