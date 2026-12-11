"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { card, input, type Upd } from "./ui";

export default function AdminSoldOut({ draft, upd }: { draft: SiteContent; upd: Upd }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();

  return (
    <section className="space-y-4">
      <p className="text-xs text-white/50">
        Switch a dish to Sold out and press Save. Customers still see it, greyed out, but cannot add it to the cart.
      </p>
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
        <input className={`${input} pl-9`} placeholder="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {draft.menu.map((c, ci) => {
        const rows = c.groups.flatMap((g, gi) =>
          g.items.map((it, ii) => ({ it, gi, ii })).filter(({ it }) => !needle || it.name.toLowerCase().includes(needle))
        );
        if (rows.length === 0) return null;
        return (
          <div key={c.id} className={`${card} space-y-1`}>
            <h2 className="font-display text-xl uppercase tracking-wide text-brand-yellow">{c.label}</h2>
            <ul className="divide-y divide-white/10">
              {rows.map(({ it, gi, ii }) => (
                <li key={`${gi}-${ii}`} className="flex items-center justify-between gap-3 py-2">
                  <span className={`text-sm ${it.soldOut ? "text-white/40 line-through" : ""}`}>{it.name}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!!it.soldOut}
                    aria-label={`${it.name} sold out`}
                    onClick={() =>
                      upd((d) => {
                        const t = d.menu[ci].groups[gi].items[ii];
                        if (t.soldOut) delete t.soldOut;
                        else t.soldOut = true;
                      })
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${it.soldOut ? "bg-red-500" : "bg-white/20"}`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${it.soldOut ? "left-[22px]" : "left-0.5"}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
