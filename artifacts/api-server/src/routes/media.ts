import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, mediaTable } from "@workspace/db";
import { requireAuth, getClerkUserId } from "../lib/auth";
import { isS3Configured, generatePresignedUploadUrl, buildS3Key } from "../lib/s3";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const familyId = typeof req.query.familyId === "string" ? parseInt(req.query.familyId) : undefined;
  const personId = typeof req.query.personId === "string" ? parseInt(req.query.personId) : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;

  const conditions = [];
  if (familyId) conditions.push(eq(mediaTable.familyId, familyId));
  if (personId) conditions.push(eq(mediaTable.personId, personId));
  if (type) conditions.push(eq(mediaTable.mediaType, type));

  const items = await db
    .select()
    .from(mediaTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(100);

  res.json(items);
});

router.post("/", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);
  const [item] = await db.insert(mediaTable).values({ ...req.body, uploadedByUserId: userId }).returning();
  res.status(201).json(item);
});

router.post("/upload-url", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);
  const { fileName, mediaType, mimeType } = req.body as { fileName: string; mediaType: string; mimeType: string };

  if (!isS3Configured()) {
    res.status(503).json({
      error: "S3 not configured",
      message: "AWS credentials are not set. File uploads will be available once AWS credentials are provided.",
    });
    return;
  }

  const key = buildS3Key(mediaType || "media", userId, fileName);
  const { uploadUrl, publicUrl } = await generatePresignedUploadUrl(key, mimeType);
  res.json({ uploadUrl, publicUrl, key });
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [item] = await db.select().from(mediaTable).where(eq(mediaTable.id, id));
  if (!item) { res.status(404).json({ error: "Media not found" }); return; }
  res.json(item);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  const [item] = await db.delete(mediaTable).where(eq(mediaTable.id, id)).returning();
  if (!item) { res.status(404).json({ error: "Media not found" }); return; }
  res.status(204).end();
});

export default router;
