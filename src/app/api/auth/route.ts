import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { currentUser, setLogin } from "@/lib/auth";
import { cookies } from "next/headers";

const credentials = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80).optional(),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  password: z.string().min(8, "Password must be at least 8 characters.").max(100),
});

export async function GET() {
  return NextResponse.json({ user: await currentUser() });
}

export async function POST(req: Request) {
  let body: z.infer<typeof credentials>;
  try {
    body = credentials.parse(await req.json());
  } catch (e) {
    const message = e instanceof z.ZodError ? e.issues[0]?.message : "Invalid request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const email = body.email.toLowerCase();
  const registering = Boolean(body.name);

  if (registering) {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "That email is already registered." }, { status: 409 });
    try {
      const user = await db.user.create({
        data: { name: body.name!, email, passwordHash: await bcrypt.hash(body.password, 12) },
      });
      await setLogin(user.id);
      return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        return NextResponse.json({ error: "That email is already registered." }, { status: 409 });
      }
      console.error("Register failed:", e);
      return NextResponse.json({ error: "Could not create your account right now." }, { status: 500 });
    }
  }

  try {
    const user = await db.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    await setLogin(user.id);
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    console.error("Sign in failed:", e);
    return NextResponse.json({ error: "Could not sign in right now. Please try again." }, { status: 500 });
  }
}

export async function DELETE() {
  (await cookies()).delete("smartstore_session");
  return NextResponse.json({ ok: true });
}
