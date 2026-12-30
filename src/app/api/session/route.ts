import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { expireOldSessions, serializeSession } from "@/lib/sessions";
export async function GET() { const u = await currentUser(); if (!u) return NextResponse.json({ error: "Please sign in." }, { status: 401 }); await expireOldSessions(u.id); const session = await db.shoppingSession.findFirst({ where: { userId: u.id, status: "ACTIVE" }, include: { items: { include: { product: { include: { category: true } } } } } }); return NextResponse.json({ session: session ? serializeSession(session) : session }); }
export async function POST() { const u = await currentUser(); if (!u) return NextResponse.json({ error: "Please sign in." }, { status: 401 }); await expireOldSessions(u.id); const session = await db.shoppingSession.findFirst({ where: { userId: u.id, status: "ACTIVE" }, include: { items: { include: { product: { include: { category: true } } } } } }) ?? await db.shoppingSession.create({ data: { userId: u.id }, include: { items: { include: { product: { include: { category: true } } } } } }); return NextResponse.json({ session: serializeSession(session) }); }
