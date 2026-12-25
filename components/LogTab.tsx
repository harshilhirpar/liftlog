"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Exercise, fromKg, localDate, sessions, suggest, toKg, Unit, WorkSet } from "@/lib/stats";
import type { Me } from "./App";
import Picker, { imageUrl } from "./Picker";

type Props = {
  me: Me; exercises: Exercise[]; sets: WorkSet[]; selected: string | null;
  setSelected: (id: string | null) => void;
  setSets: React.Dispatch<React.SetStateAction<WorkSet[]>>;
  setExercises: React.Dispatch<React.SetStateAction<Exercise[]>>;
};

export const describe = (s: WorkSet, unit: Unit) => `${s.weightKg ? `${fromKg(s.weightKg, unit)} ${unit}` : "Bodyweight"} × ${s.reps}${s.warmup ? " (warm-up)" : ""}`;

export default function LogTab(p: Props) {
  const exercise = p.exercises.find((e) => e.id === p.selected);
  if (!exercise) return <Picker exercises={p.exercises} sets={p.sets} pick={(id) => { p.setSelected(id); window.scrollTo(0, 0); }} added={(e) => p.setExercises((l) => [e, ...l])} />;
  return <Logger key={exercise.id + p.me.unit} {...p} exercise={exercise} />;
}

function Logger({ me, sets, setSets, setSelected, exercise }: Props & { exercise: Exercise }) {
  const today = localDate();
  const [date, setDate] = useState(today);
  const mine = sets.filter((s) => s.exerciseId === exercise.id);
  const all = sessions(mine);
  const past = all.filter((s) => s.date < date).reverse();
  const current = all.find((s) => s.date === date)?.sets ?? [];
  const target = suggest(mine, date, me.unit, me.repMin, me.repMax);
  const lastSet = current.at(-1);
  const work = mine.filter((s) => !s.warmup);
  const bestKg = Math.max(0, ...work.map((s) => s.weightKg));

  const [weight, setWeight] = useState(String(lastSet ? fromKg(lastSet.weightKg, me.unit) : target?.weight ?? ""));
  const [reps, setReps] = useState(String(lastSet?.reps ?? target?.reps ?? me.repMin));
  const [warmup, setWarmup] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { setEditing(null); }, [date]);

  const step = me.unit === "lb" ? 5 : 2.5;
  const bump = (v: string, by: number, min: number) => String(Math.max(min, Math.round(((Number(v) || 0) + by) * 100) / 100));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (weight.trim() === "") return setError("Enter a weight (0 for bodyweight)");
    setBusy(true); setError("");
    const data = { exerciseId: exercise.id, date, weightKg: toKg(Number(weight), me.unit), reps: Number(reps), warmup };
    try {
      if (editing) {
        await api(`/api/sets/${editing}`, "PATCH", data);
        setSets((l) => l.map((s) => (s.id === editing ? { ...s, ...data } : s)));
        setEditing(null);
      } else {
        const made = await api<WorkSet>("/api/sets", "POST", data);
        setSets((l) => [...l, made]);
      }
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  async function remove(id: string) {
    if (!confirm("Delete this set?")) return;
    try {
      await api(`/api/sets/${id}`, "DELETE");
      setSets((l) => l.filter((s) => s.id !== id));
      if (editing === id) setEditing(null);
    } catch (err) { setError((err as Error).message); }
  }

  return (
    <>
      <button className="link" onClick={() => setSelected(null)}>‹ All exercises</button>
      <h1>{exercise.name}</h1>

      <div className="card target">
        {past[0] ? (
          <>
            <div className="muted">Last time · {past[0].date}</div>
            <div>{past[0].sets.map((s) => describe(s, me.unit)).join(", ")}</div>
            {target && (<>
              <div className="muted" style={{ marginTop: 8 }}>Target today</div>
              <div className="big">{target.weight ? `${target.weight} ${me.unit}` : "Bodyweight"} × {target.reps}</div>
              <div className="muted">{target.why}{bestKg ? ` Heaviest ever: ${fromKg(bestKg, me.unit)} ${me.unit}.` : ""}</div>
            </>)}
          </>
        ) : <div className="muted">No earlier sessions. Log today and you will get a target next time.</div>}
      </div>

      <form className="card stack" onSubmit={save}>
        <label className="muted" htmlFor="weight">Weight ({me.unit}){exercise.equipment === "dumbbell" ? ", per dumbbell" : ""}</label>
        <div className="row stepper">
          <button type="button" aria-label="Less weight" onClick={() => setWeight(bump(weight, -step, 0))}>−</button>
          <input id="weight" inputMode="decimal" type="number" step="any" min="0" value={weight} onChange={(e) => setWeight(e.target.value)} />
          <button type="button" aria-label="More weight" onClick={() => setWeight(bump(weight, step, 0))}>+</button>
        </div>
        <label className="muted" htmlFor="reps">Reps</label>
        <div className="row stepper">
          <button type="button" aria-label="Fewer reps" onClick={() => setReps(bump(reps, -1, 1))}>−</button>
          <input id="reps" inputMode="numeric" type="number" min="1" step="1" required value={reps} onChange={(e) => setReps(e.target.value)} />
          <button type="button" aria-label="More reps" onClick={() => setReps(bump(reps, 1, 1))}>+</button>
        </div>
        <div className="row between">
          <label className="row"><input type="checkbox" checked={warmup} onChange={(e) => setWarmup(e.target.checked)} /> Warm-up</label>
          <input style={{ width: 170 }} type="date" aria-label="Workout date" max={today} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </div>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary" disabled={busy}>{busy ? "Saving…" : editing ? "Update set" : "Save set"}</button>
        {editing && <button type="button" onClick={() => setEditing(null)}>Cancel edit</button>}
      </form>

      {current.length > 0 && (
        <div className="card">
          <h2>{date === today ? "Today" : date}</h2>
          {current.map((s, i) => (
            <div className="row between" key={s.id}>
              <span>{i + 1}. {describe(s, me.unit)}</span>
              <span>
                <button className="link" onClick={() => { setEditing(s.id); setWeight(String(fromKg(s.weightKg, me.unit))); setReps(String(s.reps)); setWarmup(s.warmup); }}>Edit</button>
                <button className="link" onClick={() => remove(s.id)}>Delete</button>
              </span>
            </div>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <div className="card">
          <h2>Past sessions</h2>
          <table><tbody>{past.slice(0, 8).map((s) => <tr key={s.date}><td style={{ whiteSpace: "nowrap" }}>{s.date}</td><td>{s.sets.map((x) => describe(x, me.unit)).join(", ")}</td></tr>)}</tbody></table>
        </div>
      )}

      {(exercise.instructions.length > 0 || exercise.image) && (
        <details className="card">
          <summary>How to do it</summary>
          {exercise.image && <img src={imageUrl(exercise.image)} alt={exercise.name} style={{ width: "100%", borderRadius: 8 }} loading="lazy" />}
          <ol>{exercise.instructions.map((t, i) => <li key={i}>{t}</li>)}</ol>
        </details>
      )}
    </>
  );
}
