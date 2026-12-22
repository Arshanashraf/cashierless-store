import { db } from "@/lib/db";
export async function expireOldSessions(userId: string) {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const result = await db.shoppingSession.updateMany({ where: { userId, status: "ACTIVE", createdAt: { lt: cutoff } }, data: { status: "EXPIRED" } });
  return result.count;
}
