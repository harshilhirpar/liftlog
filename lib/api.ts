import { NextResponse } from "next/server";
import { currentUser } from "./auth";
import { getDb } from "./db";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

type User = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

export async function withUser(fn: (user: User) => Promise<Response>) {
  const user = await currentUser();
  return user ? fn(user) : fail("Please sign in", 401);
}

export async function body(req: Request): Promise<Record<string, unknown>> {
  if (!req.headers.get("content-type")?.includes("application/json")) return {};
  const b = await req.json().catch(() => null);
  return b && typeof b === "object" ? b : {};
}

/** Allows 10 tries per key in a 15 minute window. */
export async function tooMany(req: Request, scope: string) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${scope}:${ip}`;
  const col = (await getDb()).collection("attempts");
  await col.insertOne({ key, at: new Date() });
  return (await col.countDocuments({ key, at: { $gt: new Date(Date.now() - 900_000) } })) > 10;
}


// something
export function parseSet(b: Record<string, unknown>) {
  const weightKg = b.weightKg, reps = b.reps, date = b.date;
  if (typeof weightKg !== "number" || !(weightKg >= 0 && weightKg <= 1000)) return "Enter a weight between 0 and 1000 kg";
  if (typeof reps !== "number" || !Number.isInteger(reps) || reps < 1 || reps > 1000) return "Reps must be a whole number from 1 to 1000";
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) return "Invalid date";
  return { weightKg, reps, date, warmup: b.warmup === true };
}
