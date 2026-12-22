import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { currentUser, setLogin } from "@/lib/auth";
import { cookies } from "next/headers";
const credentials = z.object({ name: z.string().trim().min(2).max(80).optional(), email: z.string().email().max(254), password: z.string().min(8).max(100) });
export async function GET() { return NextResponse.json({ user: await currentUser() }); }
export async function POST(req: Request) { try { const body = credentials.parse(await req.json()); const registering = Boolean(body.name); const user = registering ? await db.user.create({ data: { name: body.name!, email: body.email.toLowerCase(), passwordHash: await bcrypt.hash(body.password, 12) } }) : await db.user.findUnique({ where: { email: body.email.toLowerCase() } }); if (!user || (!registering && !(await bcrypt.compare(body.password, user.passwordHash)))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 }); await setLogin(user.id); return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } }); } catch (e) { return NextResponse.json({ error: e instanceof z.ZodError ? e.issues[0]?.message : "That email is already registered." }, { status: 400 }); } }
export async function DELETE() { (await cookies()).delete("smartstore_session"); return NextResponse.json({ ok: true }); }
