import { NextResponse } from "next/server";
import { body, fail, withUser } from "@/lib/api";
import { getDb } from "@/lib/db";
import { GROUPS } from "@/lib/stats";

export async function GET() {
  return withUser(async (u) => {
    const rows = await (await getDb()).collection("exercises").find({ userId: u._id }).toArray();
    return NextResponse.json(rows.map((e) => ({
      id: `custom-${e._id}`, name: e.name, group: e.group, equipment: "custom", muscles: [], instructions: [], image: null,
    })));
  });
}

export async function POST(req: Request) {
  return withUser(async (u) => {
    const b = await body(req);
    const name = String(b.name ?? "").trim();
    const group = String(b.group ?? "");
    if (!name || name.length > 80) return fail("Name must be 1 to 80 characters");
    if (!(GROUPS as readonly string[]).includes(group)) return fail("Pick a body part");
    const r = await (await getDb()).collection("exercises").insertOne({ userId: u._id, name, group });
    return NextResponse.json({ id: `custom-${r.insertedId}`, name, group, equipment: "custom", muscles: [], instructions: [], image: null });
  });
}
