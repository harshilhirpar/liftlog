"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function Auth({ onDone }: { onDone: () => void }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await api(`/api/auth/${signup ? "register" : "login"}`, "POST", Object.fromEntries(new FormData(e.currentTarget)));
      onDone();
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }

  return (
    <main>
      <h1>LiftLog</h1>
      <form className="card stack" onSubmit={submit}>
        <h2>{signup ? "Create account" : "Sign in"}</h2>
        <input name="username" placeholder="Username" autoComplete="username" autoCapitalize="none" required />
        <input name="password" type="password" placeholder="Password (8+ characters)" autoComplete={signup ? "new-password" : "current-password"} required />
        {signup && <input name="inviteCode" placeholder="Invite code" autoCapitalize="none" required />}
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
        <button type="button" className="link" onClick={() => { setSignup(!signup); setError(""); }}>
          {signup ? "I already have an account" : "New here? Create an account"}
        </button>
      </form>
    </main>
  );
}
