export const GROUPS = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Forearms", "Legs", "Glutes", "Core", "Neck"] as const;

export type Unit = "lb" | "kg";
export type Exercise = { id: string; name: string; group: string; equipment: string; muscles: string[]; instructions: string[]; image: string | null };
export type WorkSet = { id: string; exerciseId: string; date: string; weightKg: number; reps: number; warmup: boolean };

const LB = 0.45359237;
export const fromKg = (kg: number, unit: Unit) => Math.round((unit === "lb" ? kg / LB : kg) * 100) / 100;
export const toKg = (v: number, unit: Unit) => (unit === "lb" ? v * LB : v);

/** Epley estimate of a one-rep max. */
export const oneRepMax = (kg: number, reps: number) => (reps === 1 ? kg : kg * (1 + reps / 30));

export function localDate(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export type Session = { date: string; sets: WorkSet[]; topKg: number; e1rmKg: number; volumeKg: number; bestReps: number };

/** One entry per training day, oldest first. Warm-ups stay listed but don't count in the numbers. */
export function sessions(sets: WorkSet[]): Session[] {
  const days = new Map<string, WorkSet[]>();
  for (const s of sets) days.set(s.date, [...(days.get(s.date) ?? []), s]);
  return [...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, list]) => {
    const work = list.filter((s) => !s.warmup);
    return {
      date, sets: list,
      topKg: Math.max(0, ...work.map((s) => s.weightKg)),
      e1rmKg: Math.max(0, ...work.map((s) => oneRepMax(s.weightKg, s.reps))),
      volumeKg: work.reduce((t, s) => t + s.weightKg * s.reps, 0),
      bestReps: Math.max(0, ...work.map((s) => s.reps)),
    };
  });
}

/**
 * Double progression: add reps at the same weight until every top-weight set
 * reaches repMax, then add weight and restart at repMin.
 */
export function suggest(sets: WorkSet[], today: string, unit: Unit, repMin: number, repMax: number) {
  const last = sessions(sets.filter((s) => !s.warmup && s.date < today)).at(-1);
  if (!last) return null;
  const top = last.sets.filter((s) => s.weightKg === last.topKg);
  const fewest = Math.min(...top.map((s) => s.reps));
  const weight = fromKg(last.topKg, unit);
  if (weight === 0) {
    return { weight: 0, reps: fewest + 1, why: "Bodyweight: aim for one more rep on each set." };
  }
  if (fewest >= repMax) {
    const step = unit === "lb" ? 5 : 2.5;
    return { weight: Math.round((weight + step) * 100) / 100, reps: repMin, why: `You hit ${repMax}+ reps on every top set, so add ${step} ${unit}.` };
  }
  return { weight, reps: Math.min(repMax, Math.max(repMin, fewest + 1)), why: `Keep the weight and build toward ${repMax} reps.` };
}
