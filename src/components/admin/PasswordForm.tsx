"use client";

import { useState, type FormEvent } from "react";

const input =
  "w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white outline-none ring-1 ring-white/10 focus:ring-brand-yellow";

export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (next.length < 8) return setMsg({ ok: false, text: "The new password must be at least 8 characters." });
    if (next !== again) return setMsg({ ok: false, text: "The two new passwords do not match." });
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next }),
      });
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (res.ok) {
        setMsg({ ok: true, text: "Password changed. Use the new password next time you log in." });
        setCurrent("");
        setNext("");
        setAgain("");
      } else {
        setMsg({ ok: false, text: data.error ?? "Could not change the password." });
      }
    } catch {
      setMsg({ ok: false, text: "Network problem. Please try again." });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
      <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">
        Change password
      </h2>
      <input className={input} type="password" autoComplete="current-password" placeholder="Current password"
        value={current} onChange={(e) => setCurrent(e.target.value)} />
      <input className={input} type="password" autoComplete="new-password" placeholder="New password (min 8)"
        value={next} onChange={(e) => setNext(e.target.value)} />
      <input className={input} type="password" autoComplete="new-password" placeholder="Repeat new password"
        value={again} onChange={(e) => setAgain(e.target.value)} />
      {msg && <p className={`text-sm ${msg.ok ? "text-green-300" : "text-red-300"}`}>{msg.text}</p>}
      <button type="submit" disabled={busy || !current || !next || !again}
        className="rounded-full bg-brand-yellow px-6 py-2.5 text-sm font-bold text-brand-charcoal disabled:opacity-40">
        {busy ? "Saving..." : "Password badlo"}
      </button>
    </form>
  );
}
