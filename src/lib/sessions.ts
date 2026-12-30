import { db } from "@/lib/db";
export async function expireOldSessions(userId: string) {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const result = await db.shoppingSession.updateMany({ where: { userId, status: "ACTIVE", createdAt: { lt: cutoff } }, data: { status: "EXPIRED" } });
  return result.count;
}

/** Adds the category name on each item's product, which the storefront UI expects. */
export function serializeSession<T extends { items: { product: { category: { name: string } } }[] }>(session: T) {
  return {
    ...session,
    items: session.items.map((item) => ({
      ...item,
      product: { ...item.product, category: item.product.category.name },
    })),
  };
}
