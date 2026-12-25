import { NextResponse } from "next/server";
import { body, fail, withUser } from "@/lib/api";
import { getDb } from "@/lib/db";

export async function GET() {
  return withUser(async (u) =>
    NextResponse.json({ username: u.username, unit: u.unit, repMin: u.repMin, repMax: u.repMax }));
}

export async function PATCH(req: Request) {
  return withUser(async (u) => {
    const b = await body(req);
    const set: Record<string, unknown> = {};
    if (b.unit === "lb" || b.unit === "kg") set.unit = b.unit;
    if (b.repMin !== undefined || b.repMax !== undefined) {
      const min = Number(b.repMin), max = Number(b.repMax);
      if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max > 50 || min >= max) {
        return fail("Rep range must be whole numbers, low below high (1 to 50)");
      }
      set.repMin = min; set.repMax = max;
    }
    if (Object.keys(set).length) await (await getDb()).collection("users").updateOne({ _id: u._id }, { $set: set });
    return NextResponse.json({ ok: true });
  });
}
