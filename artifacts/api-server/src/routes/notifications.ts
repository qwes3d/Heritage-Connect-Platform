import { Router } from "express";
import { eq, desc, and, sql } from "drizzle-orm";
import { db, notificationsTable } from "@workspace/db";
import { requireAuth, getClerkUserId } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);

  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.clerkUserId, userId))
    .orderBy(desc(notificationsTable.createdAt))
    .limit(30);

  const [unreadRow] = await db
    .select({ count: sql<number>`count(*)` })
    .from(notificationsTable)
    .where(and(eq(notificationsTable.clerkUserId, userId), eq(notificationsTable.isRead, false)));

  res.json({
    notifications,
    unreadCount: Number(unreadRow?.count ?? 0),
  });
});

router.post("/:id/read", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid notification id" });
    return;
  }

  await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(and(eq(notificationsTable.id, id), eq(notificationsTable.clerkUserId, userId)));

  res.json({ success: true });
});

router.post("/read-all", requireAuth, async (req, res) => {
  const userId = getClerkUserId(req);

  await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(and(eq(notificationsTable.clerkUserId, userId), eq(notificationsTable.isRead, false)));

  res.json({ success: true });
});

export default router;
