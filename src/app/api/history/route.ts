import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
export async function GET() { const u = await currentUser(); if (!u) return NextResponse.json({ error: "Please sign in." }, { status: 401 }); const receipts = await db.receipt.findMany({ where: { session: { userId: u.id } }, include: { session: { include: { items: { include: { product: true } } } } }, orderBy: { createdAt: "desc" } }); const all = u.role === "ADMIN" ? await db.receipt.findMany({ include: { session: { include: { user: { select: { id: true, name: true, email: true, role: true } }, items: { include: { product: true } } } } }, orderBy: { createdAt: "desc" }, take: 10 }) : receipts; return NextResponse.json({ receipts, all }); }
