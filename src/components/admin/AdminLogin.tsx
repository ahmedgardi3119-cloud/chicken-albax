"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function AdminLogin() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const data: { error?: string } = await res.json().catch(() => ({}));
      setErr(data.error ?? "Login failed.");
    } catch {
      setErr("Network problem. Please try again.");
    }
    setBusy(false);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-brand-charcoal p-4 text-white">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white/5 p-6 shadow-card ring-1 ring-white/10"
      >
        <h1 className="font-display text-4xl uppercase tracking-wide text-brand-yellow">
          Admin Login
        </h1>
        <p className="text-sm text-white/60">Manage the Chicken Albax menu &amp; highlights.</p>
        <input
          type="password"
          autoComplete="current-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Password"
          className="w-full rounded-lg bg-white/10 px-4 py-3 outline-none ring-1 ring-white/10 focus:ring-brand-yellow"
        />
        {err && <p className="text-sm text-red-300">{err}</p>}
        <button
          type="submit"
          disabled={busy || !pw}
          className="w-full rounded-full bg-brand-yellow px-6 py-3 font-bold text-brand-charcoal disabled:opacity-50"
        >
          {busy ? "Checking..." : "Login"}
        </button>
      </form>
    </main>
  );
}
