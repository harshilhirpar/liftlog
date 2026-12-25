"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { Exercise, Unit, WorkSet } from "@/lib/stats";
import Auth from "./Auth";
import LogTab from "./LogTab";
import ProgressTab from "./ProgressTab";
import HistoryTab from "./HistoryTab";
import SettingsTab from "./SettingsTab";

export type Me = { username: string; unit: Unit; repMin: number; repMax: number };
const TABS = ["Log", "Progress", "History", "Settings"] as const;

export default function App() {
  const [state, setState] = useState<"loading" | "out" | "in" | "error">("loading");
  const [error, setError] = useState("");
  const [me, setMe] = useState<Me | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [sets, setSets] = useState<WorkSet[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Log");
  const [selected, setSelected] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const user = await api<Me>("/api/me");
      const [library, custom, mine] = await Promise.all([
        api<Exercise[]>("/exercises.json"), api<Exercise[]>("/api/exercises"), api<WorkSet[]>("/api/sets"),
      ]);
      setMe(user); setExercises([...custom, ...library]); setSets(mine); setState("in");
    } catch (e) {
      if ((e as { status?: number }).status === 401) setState("out");
      else { setError((e as Error).message); setState("error"); }
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state === "loading") return <main className="muted">Loading…</main>;
  if (state === "error") return <main><p className="error">{error}</p><button onClick={() => { setState("loading"); load(); }}>Try again</button></main>;
  if (state === "out" || !me) return <Auth onDone={() => { setState("loading"); load(); }} />;

  return (
    <>
      <main>
        {tab === "Log" && <LogTab me={me} exercises={exercises} sets={sets} setSets={setSets} setExercises={setExercises} selected={selected} setSelected={setSelected} />}
        {tab === "Progress" && <ProgressTab me={me} exercises={exercises} sets={sets} selected={selected} />}
        {tab === "History" && <HistoryTab me={me} exercises={exercises} sets={sets} open={(id) => { setSelected(id); setTab("Log"); }} />}
        {tab === "Settings" && <SettingsTab me={me} setMe={setMe} signOut={async () => {
          await api("/api/auth/logout", "POST");
          setSets([]); setExercises([]); setSelected(null); setMe(null); setTab("Log"); setState("out");
        }} />}
      </main>
      <nav>{TABS.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => { setTab(t); window.scrollTo(0, 0); }}>{t}</button>)}</nav>
    </>
  );
}
