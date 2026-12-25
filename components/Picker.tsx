"use client";
import { useMemo, useState } from "react";
import { api } from "@/lib/client";
import { Exercise, GROUPS, WorkSet } from "@/lib/stats";

export const imageUrl = (p: string) => `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${p}`;

export default function Picker({ exercises, sets, pick, added }: { exercises: Exercise[]; sets: WorkSet[]; pick: (id: string) => void; added: (e: Exercise) => void }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("All");
  const [equipment, setEquipment] = useState("");
  const [limit, setLimit] = useState(40);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const lastUsed = useMemo(() => new Map(sets.map((s) => [s.exerciseId, s.date])), [sets]);
  const kinds = useMemo(() => [...new Set(exercises.map((e) => e.equipment))].sort(), [exercises]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = exercises
    .filter((e) => (group === "All" || e.group === group) && (!equipment || e.equipment === equipment) && words.every((w) => e.name.toLowerCase().includes(w)))
    .sort((a, b) => (lastUsed.get(b.id) ?? "").localeCompare(lastUsed.get(a.id) ?? "") || a.name.localeCompare(b.name));

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const made = await api<Exercise>("/api/exercises", "POST", Object.fromEntries(new FormData(e.currentTarget)));
      added(made); pick(made.id);
    } catch (err) { setError((err as Error).message); }
  }

  return (
    <>
      <h1>Choose an exercise</h1>
      <input type="search" placeholder={`Search ${exercises.length} exercises`} value={q} onChange={(e) => { setQ(e.target.value); setLimit(40); }} />
      <div className="chips">{["All", ...GROUPS].map((g) => <button key={g} className={`chip ${g === group ? "on" : ""}`} onClick={() => { setGroup(g); setLimit(40); }}>{g}</button>)}</div>
      <select value={equipment} onChange={(e) => setEquipment(e.target.value)} aria-label="Equipment">
        <option value="">Any equipment</option>
        {kinds.map((k) => <option key={k}>{k}</option>)}
      </select>
      <div className="stack" style={{ marginTop: 10 }}>
        {found.slice(0, limit).map((e) => (
          <button key={e.id} className="item" onClick={() => pick(e.id)}>
            {e.image ? <img src={imageUrl(e.image)} alt="" loading="lazy" /> : null}
            <span><b>{e.name}</b><br /><span className="muted">{e.group} · {e.equipment}{lastUsed.has(e.id) ? ` · last ${lastUsed.get(e.id)}` : ""}</span></span>
          </button>
        ))}
        {!found.length && <p className="muted">No match. Add it below as your own exercise.</p>}
        {found.length > limit && <button onClick={() => setLimit(limit + 40)}>Show more ({found.length - limit})</button>}
        <button className="link" onClick={() => setAdding(!adding)}>+ Add a custom exercise</button>
        {adding && (
          <form className="card stack" onSubmit={create}>
            <input name="name" placeholder="Exercise name" defaultValue={q} maxLength={80} required />
            <select name="group" defaultValue={group === "All" ? "Chest" : group}>{GROUPS.map((g) => <option key={g}>{g}</option>)}</select>
            {error && <div className="error">{error}</div>}
            <button className="primary">Add exercise</button>
          </form>
        )}
      </div>
    </>
  );
}
