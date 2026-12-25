import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { body, fail, parseSet, withUser } from "@/lib/api";
import { getDb } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  return withUser(async (u) => {
    const { id } = await params;
    const set = parseSet(await body(req));
    if (typeof set === "string") return fail(set);
    if (!ObjectId.isValid(id)) return fail("Not found", 404);
    const r = await (await getDb()).collection("sets")
      .updateOne({ _id: new ObjectId(id), userId: u._id }, { $set: set });
    return r.matchedCount ? NextResponse.json({ ok: true }) : fail("Not found", 404);
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  return withUser(async (u) => {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Not found", 404);
    const r = await (await getDb()).collection("sets").deleteOne({ _id: new ObjectId(id), userId: u._id });
    return r.deletedCount ? NextResponse.json({ ok: true }) : fail("Not found", 404);
  });
}
