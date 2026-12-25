import { NextResponse } from "next/server";
import { body, fail, parseSet, withUser } from "@/lib/api";
import { getDb } from "@/lib/db";

export async function GET() {
  return withUser(async (u) => {
    const rows = await (await getDb()).collection("sets")
      .find({ userId: u._id }).sort({ date: 1, createdAt: 1 }).toArray();
    return NextResponse.json(rows.map((s) => ({
      id: s._id.toString(), exerciseId: s.exerciseId, date: s.date,
      weightKg: s.weightKg, reps: s.reps, warmup: s.warmup,
    })));
  });
}

export async function POST(req: Request) {
  return withUser(async (u) => {
    const b = await body(req);
    const set = parseSet(b);
    if (typeof set === "string") return fail(set);
    const exerciseId = b.exerciseId;
    if (typeof exerciseId !== "string" || !exerciseId || exerciseId.length > 150) return fail("Pick an exercise");
    const r = await (await getDb()).collection("sets").insertOne({ userId: u._id, exerciseId, ...set, createdAt: new Date() });
    return NextResponse.json({ id: r.insertedId.toString(), exerciseId, ...set });
  });
}
