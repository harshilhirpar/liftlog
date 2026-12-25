import { withUser } from "@/lib/api";
import { getDb } from "@/lib/db";
import library from "@/public/exercises.json";

// Quote every cell and neutralise leading characters that spreadsheets treat as formulas.
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  return withUser(async (u) => {
    const db = await getDb();
    const names = new Map<string, string>(library.map((e) => [e.id, e.name]));
    for (const e of await db.collection("exercises").find({ userId: u._id }).toArray()) names.set(`custom-${e._id}`, e.name);
    const sets = await db.collection("sets").find({ userId: u._id }).sort({ date: 1, createdAt: 1 }).toArray();
    const rows = [["date", "exercise", "weight_kg", "weight_lb", "reps", "warmup"], ...sets.map((s) => [
      s.date, names.get(s.exerciseId) ?? s.exerciseId, +s.weightKg.toFixed(2), +(s.weightKg / 0.45359237).toFixed(2), s.reps, s.warmup,
    ])];
    return new Response(rows.map((r) => r.map(cell).join(",")).join("\n"), {
      headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="workouts.csv"' },
    });
  });
}
