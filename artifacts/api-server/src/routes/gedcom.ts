import { Router } from "express";
import multer from "multer";
import { eq, inArray } from "drizzle-orm";
import { db, personsTable, familiesTable, familyMembersTable, relationshipsTable } from "@workspace/db";
import { requireAuth, getClerkUserId } from "../lib/auth";
import { parseGedcom } from "../lib/gedcom-parser";
import { exportGedcom } from "../lib/gedcom-exporter";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (
      file.originalname.toLowerCase().endsWith(".ged") ||
      file.originalname.toLowerCase().endsWith(".gedcom") ||
      file.mimetype === "text/plain" ||
      file.mimetype === "application/octet-stream"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only .ged / .gedcom files are accepted"));
    }
  },
});

router.post("/import", requireAuth, upload.single("file"), async (req, res) => {
  const userId = getClerkUserId(req);

  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const familyId = typeof req.body.familyId === "string"
    ? parseInt(req.body.familyId)
    : undefined;

  const content = req.file.buffer.toString("utf-8");
  const { persons, families, noteCount, rawLines } = parseGedcom(content);

  // Build a map from GEDCOM pointer → DB id
  const idMap = new Map<string, number>();

  // Insert persons
  let personsInserted = 0;
  for (const p of persons) {
    try {
      const [inserted] = await db
        .insert(personsTable)
        .values({
          clerkUserId: userId,
          familyId,
          firstName: p.firstName ?? "Unknown",
          lastName: p.lastName ?? "",
          middleName: p.middleName,
          gender: p.gender,
          birthDate: p.birthDate,
          birthPlace: p.birthPlace,
          deathDate: p.deathDate,
          occupation: p.occupation,
          village: p.village,
          state: p.state,
          country: p.country,
          isAlive: !p.deathDate,
        })
        .returning({ id: personsTable.id });

      if (inserted) {
        idMap.set(p.gedcomId, inserted.id);
        personsInserted++;
      }
    } catch {
      // skip duplicates
    }
  }

  // Insert relationships from GEDCOM FAM records
  let relationshipsInserted = 0;
  for (const fam of families) {
    const husbDbId = fam.husbandId ? idMap.get(fam.husbandId) : undefined;
    const wifeDbId = fam.wifeId ? idMap.get(fam.wifeId) : undefined;

    // Spouse relationship
    if (husbDbId && wifeDbId) {
      try {
        await db.insert(relationshipsTable).values({
          personId: husbDbId,
          relatedPersonId: wifeDbId,
          relationshipType: "spouse",
          marriageDate: fam.marriageDate,
          notes: fam.marriagePlace,
        }).onConflictDoNothing();
        relationshipsInserted++;
      } catch {
        // skip
      }
    }

    // Parent → child relationships
    for (const childGedId of fam.childIds) {
      const childDbId = idMap.get(childGedId.replace(/@/g, ""));
      if (!childDbId) continue;

      if (husbDbId) {
        try {
          await db.insert(relationshipsTable).values({
            personId: husbDbId,
            relatedPersonId: childDbId,
            relationshipType: "parent",
          }).onConflictDoNothing();
          relationshipsInserted++;
        } catch {
          // skip
        }
      }
      if (wifeDbId) {
        try {
          await db.insert(relationshipsTable).values({
            personId: wifeDbId,
            relatedPersonId: childDbId,
            relationshipType: "parent",
          }).onConflictDoNothing();
          relationshipsInserted++;
        } catch {
          // skip
        }
      }
    }
  }

  res.json({
    success: true,
    summary: {
      personsImported: personsInserted,
      personsSkipped: persons.length - personsInserted,
      relationshipsImported: relationshipsInserted,
      familyUnitsProcessed: families.length,
      notesFound: noteCount,
      rawLines,
    },
  });
});

router.get("/export/:familyId", requireAuth, async (req, res) => {
  const familyId = parseInt(String(req.params.familyId));

  const [family] = await db
    .select()
    .from(familiesTable)
    .where(eq(familiesTable.id, familyId));

  if (!family) {
    res.status(404).json({ error: "Family not found" });
    return;
  }

  const persons = await db
    .select()
    .from(personsTable)
    .where(eq(personsTable.familyId, familyId));

  const personIds = persons.map((p) => p.id);

  const relationships =
    personIds.length > 0
      ? await db
          .select()
          .from(relationshipsTable)
          .where(inArray(relationshipsTable.personId, personIds))
      : [];

  const gedcomContent = exportGedcom(
    persons,
    [family],
    relationships,
    family.name,
  );

  const filename = `${family.name.replace(/\s+/g, "_")}_family.ged`;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(gedcomContent);
});

export default router;
