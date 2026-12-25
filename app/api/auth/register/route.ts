import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { body, fail, tooMany } from "@/lib/api";
import { startSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const b = await body(req);
  const username = String(b.username ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  if (await tooMany(req, "register")) return fail("Too many tries. Wait 15 minutes.", 429);
  if (!process.env.INVITE_CODE) return fail("Sign-up is closed (no INVITE_CODE set)", 403);
  if (b.inviteCode !== process.env.INVITE_CODE) return fail("Wrong invite code", 403);
  if (!/^[a-z0-9_.-]{3,30}$/.test(username)) return fail("Username: 3 to 30 letters, numbers, dot, dash or underscore");
  if (password.length < 8 || password.length > 72) return fail("Password must be 8 to 72 characters");
  try {
    const r = await (await getDb()).collection("users").insertOne({
      username, passwordHash: await bcrypt.hash(password, 11),
      unit: "lb", repMin: 8, repMax: 12, createdAt: new Date(),
    });
    await startSession(r.insertedId.toString());
    return NextResponse.json({ ok: true });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return fail("That username is taken", 409);
    throw e;
  }
}
