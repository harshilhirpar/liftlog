import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { body, fail, tooMany } from "@/lib/api";
import { startSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const b = await body(req);
  const username = String(b.username ?? "").trim().toLowerCase();
  if (await tooMany(req, `login:${username}`)) return fail("Too many tries. Wait 15 minutes.", 429);
  const user = await (await getDb()).collection("users").findOne({ username });
  if (!user || !(await bcrypt.compare(String(b.password ?? ""), user.passwordHash))) {
    return fail("Wrong username or password", 401);
  }
  await startSession(user._id.toString());
  return NextResponse.json({ ok: true });
}
