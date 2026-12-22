import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { expireOldSessions } from "@/lib/sessions";
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  await expireOldSessions(user.id);
  const [sessions, active] = await Promise.all([
    db.shoppingSession.count({ where: { userId: user.id } }),
    db.shoppingSession.findFirst({ where: { userId: user.id, status: "ACTIVE" }, include: { items: { include: { product: true } } } }),
  ]);
  return NextResponse.json({ sessions, active });
}
