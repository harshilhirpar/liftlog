"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import type { Me } from "./App";

export default function SettingsTab({ me, setMe, signOut }: { me: Me; setMe: (m: Me) => void; signOut: () => void }) {
  const [message, setMessage] = useState("");
  const [min, setMin] = useState(String(me.repMin));
  const [max, setMax] = useState(String(me.repMax));

  async function save(change: Partial<Me>) {
    try { await api("/api/me", "PATCH", change); setMe({ ...me, ...change }); setMessage("Saved"); }
    catch (e) { setMessage((e as Error).message); }
  }

  return (
    <>
      <h1>Settings</h1>
      <div className="card stack">
        <h2>Weight unit</h2>
        <div className="row">{(["lb", "kg"] as const).map((u) => <button key={u} className={`chip grow ${me.unit === u ? "on" : ""}`} onClick={() => save({ unit: u })}>{u}</button>)}</div>
      </div>
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); save({ repMin: Number(min), repMax: Number(max) }); }}>
        <h2>Target rep range</h2>
        <div className="muted">Weight goes up once every top set reaches the high number.</div>
        <div className="row">
          <input type="number" aria-label="Lowest reps" value={min} onChange={(e) => setMin(e.target.value)} />
          <span>to</span>
          <input type="number" aria-label="Highest reps" value={max} onChange={(e) => setMax(e.target.value)} />
        </div>
        <button className="primary">Save range</button>
      </form>
      {message && <p className="muted" role="status">{message}</p>}
      <div className="card stack">
        <div className="muted">Signed in as {me.username}</div>
        <a href="/api/export">Download my data (CSV)</a>
        <button onClick={signOut}>Sign out</button>
      </div>
    </>
  );
}
