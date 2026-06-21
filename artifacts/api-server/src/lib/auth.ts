import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

export function getClerkUserId(req: Request): string {
  const { userId } = getAuth(req);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}
