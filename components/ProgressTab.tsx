"use client";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Exercise, fromKg, GROUPS, localDate, sessions, WorkSet } from "@/lib/stats";
import type { Me } from "./App";

const tick = { fill: "var(--muted)", fontSize: 12 };
const tip = { contentStyle: { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 8 }, labelStyle: { color: "var(--muted)" }, itemStyle: { color: "var(--ink)" } };

export default function ProgressTab({ me, exercises, sets, selected }: { me: Me; exercises: Exercise[]; sets: WorkSet[]; selected: string | null }) {
  const names = new Map(exercises.map((e) => [e.id, e]));
  const logged = [...new Set(sets.map((s) => s.exerciseId))].sort((a, b) => (names.get(a)?.name ?? a).localeCompare(names.get(b)?.name ?? b));
  const [id, setId] = useState(selected && logged.includes(selected) ? selected : sets.at(-1)?.exerciseId ?? "");

  if (!sets.length) return <><h1>Progress</h1><p className="muted">Save your first set and your charts will appear here.</p></>;

  const history = sessions(sets.filter((s) => s.exerciseId === id && !s.warmup));
  const weighted = history.some((s) => s.topKg > 0);
  const data = history.map((s) => ({ date: s.date, top: fromKg(s.topKg, me.unit), e1rm: Math.round(fromKg(s.e1rmKg, me.unit) * 10) / 10, volume: Math.round(fromKg(s.volumeKg, me.unit)), reps: s.bestReps }));
  const metrics = weighted
    ? [["top", `Heaviest set (${me.unit})`], ["e1rm", `Estimated 1-rep max (${me.unit})`], ["volume", `Total volume (${me.unit} × reps)`]] as const
    : [["reps", "Most reps in a set"]] as const;

  const since = new Date(); since.setDate(since.getDate() - 6);
  const week = sets.filter((s) => !s.warmup && s.date >= localDate(since) && s.date <= localDate());
  const perGroup = GROUPS.map((g) => ({ group: g, sets: week.filter((s) => names.get(s.exerciseId)?.group === g).length }));

  return (
    <>
      <h1>Progress</h1>
      <select value={id} onChange={(e) => setId(e.target.value)} aria-label="Exercise" style={{ marginBottom: 12 }}>
        {logged.map((x) => <option key={x} value={x}>{names.get(x)?.name ?? x}</option>)}
      </select>
      {!data.length && <p className="muted">Only warm-up sets logged for this exercise so far.</p>}
      {data.length > 0 && (<>
        <div className="stats">
          <div className="card"><div className="muted">Sessions</div><div className="big">{data.length}</div></div>
          <div className="card"><div className="muted">{weighted ? "Best weight" : "Best reps"}</div><div className="big">{Math.max(...data.map((d) => (weighted ? d.top : d.reps)))}</div></div>
          <div className="card"><div className="muted">{weighted ? "Best est. 1RM" : "Latest reps"}</div><div className="big">{weighted ? Math.max(...data.map((d) => d.e1rm)) : data.at(-1)!.reps}</div></div>
        </div>
        {metrics.map(([key, label]) => (
          <div className="card" key={key}>
            <h2>{label}</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="date" tick={tick} tickFormatter={(d: string) => d.slice(5)} stroke="var(--line)" minTickGap={24} />
                <YAxis tick={tick} stroke="var(--line)" domain={["auto", "auto"]} width={52} />
                <Tooltip {...tip} />
                <Line dataKey={key} name={label} stroke="var(--series)" strokeWidth={2} dot={{ r: 4, fill: "var(--series)", stroke: "var(--card)", strokeWidth: 2 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ))}
      </>)}
      <div className="card">
        <h2>Sets per body part, last 7 days</h2>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={perGroup} layout="vertical" margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
            <CartesianGrid stroke="var(--line)" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={tick} stroke="var(--line)" />
            <YAxis type="category" dataKey="group" tick={tick} width={72} stroke="var(--line)" interval={0} />
            <Tooltip {...tip} cursor={{ fill: "var(--line)", opacity: 0.4 }} />
            <Bar dataKey="sets" name="Sets" fill="var(--series)" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {data.length > 0 && (
        <details className="card"><summary>View as table</summary>
          <table><thead><tr><th>Date</th>{metrics.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
            <tbody>{[...data].reverse().map((d) => <tr key={d.date}><td>{d.date}</td>{metrics.map(([k]) => <td key={k}>{d[k]}</td>)}</tr>)}</tbody></table>
        </details>
      )}
    </>
  );
}
