import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
const secretValue = process.env.AUTH_SECRET;
if (process.env.NODE_ENV === "production" && !secretValue) throw new Error("AUTH_SECRET must be set in production.");
const secret = new TextEncoder().encode(secretValue || "dev-only-smartstore-secret-change-this-now");
export async function setLogin(id: string) { const token = await new SignJWT({ sub: id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret); (await cookies()).set("smartstore_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800 }); }
export async function currentUser() { try { const token = (await cookies()).get("smartstore_session")?.value; if (!token) return null; const { payload } = await jwtVerify(token, secret); return await db.user.findUnique({ where: { id: String(payload.sub) }, select: { id: true, name: true, email: true, role: true } }); } catch { return null; } }
