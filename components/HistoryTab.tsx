"use client";
import { useState } from "react";
import { Exercise, WorkSet } from "@/lib/stats";
import type { Me } from "./App";
import { describe } from "./LogTab";

export default function HistoryTab({ me, exercises, sets, open }: { me: Me; exercises: Exercise[]; sets: WorkSet[]; open: (id: string) => void }) {
  const [limit, setLimit] = useState(14);
  const names = new Map(exercises.map((e) => [e.id, e]));
  const dates = [...new Set(sets.map((s) => s.date))].sort().reverse();

  return (
    <>
      <h1>History</h1>
      {!dates.length && <p className="muted">No workouts yet.</p>}
      {dates.slice(0, limit).map((date) => {
        const day = sets.filter((s) => s.date === date);
        const ids = [...new Set(day.map((s) => s.exerciseId))];
        const parts = [...new Set(ids.map((i) => names.get(i)?.group).filter(Boolean))];
        return (
          <div className="card" key={date}>
            <h2>{date}</h2>
            <div className="muted">{parts.join(", ")} · {day.length} {day.length === 1 ? "set" : "sets"}</div>
            {ids.map((i) => (
              <div key={i} style={{ marginTop: 8 }}>
                <button className="link" style={{ padding: 0 }} onClick={() => open(i)}>{names.get(i)?.name ?? i}</button>
                <div className="muted">{day.filter((s) => s.exerciseId === i).map((s) => describe(s, me.unit)).join(", ")}</div>
              </div>
            ))}
          </div>
        );
      })}
      {dates.length > limit && <button onClick={() => setLimit(limit + 14)}>Show older</button>}
    </>
  );
}
