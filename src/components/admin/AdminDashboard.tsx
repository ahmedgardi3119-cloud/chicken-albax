"use client";

import { Ban, IndianRupee, ReceiptText, TrendingUp } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import type { OrderStats } from "@/lib/order-stats";
import { dayLabel } from "./AdminOrders";
import { card } from "./ui";

function Stat({ icon: Icon, label, value, sub }: { icon: typeof Ban; label: string; value: string; sub?: string }) {
  return (
    <div className={`${card} flex items-start gap-3`}>
      <span className="rounded-lg bg-brand-yellow/15 p-2 text-brand-yellow">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wide text-white/50">{label}</p>
        <p className="font-display text-3xl leading-tight">{value}</p>
        {sub && <p className="text-xs text-white/50">{sub}</p>}
      </div>
    </div>
  );
}

export default function AdminDashboard({
  draft,
  stats,
  err,
  go,
}: {
  draft: SiteContent;
  stats: OrderStats | null;
  err: string;
  go: (tab: "orders" | "soldout") => void;
}) {
  const dishCount = draft.menu.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.items.length, 0), 0);
  const soldOut = draft.menu.reduce(
    (n, c) => n + c.groups.reduce((m, g) => m + g.items.filter((i) => i.soldOut).length, 0),
    0
  );
  const max = Math.max(1, ...(stats?.days.map((d) => d.total) ?? [1]));
  const topMax = Math.max(1, ...(stats?.top.map((t) => t.qty) ?? [1]));

  return (
    <section className="space-y-6">
      {err && <p className="rounded-lg bg-red-500/20 p-3 text-sm text-red-300">{err}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={ReceiptText} label="Orders today" value={stats ? String(stats.today.count) : "…"} sub="India time" />
        <Stat icon={IndianRupee} label="Sales today" value={stats ? `₹${stats.today.total}` : "…"} />
        <Stat
          icon={TrendingUp}
          label="Last 7 days"
          value={stats ? `₹${stats.week.total}` : "…"}
          sub={stats ? `${stats.week.count} orders` : undefined}
        />
        <button type="button" onClick={() => go("soldout")} className="text-left">
          <Stat icon={Ban} label="Sold out now" value={`${soldOut}`} sub={`of ${dishCount} dishes · tap to manage`} />
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${card} space-y-3`}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">Daily totals</h2>
            <button type="button" onClick={() => go("orders")} className="text-xs text-white/60 underline hover:text-white">
              All orders
            </button>
          </div>
          {!stats && <p className="text-sm text-white/50">Loading…</p>}
          <ul className="space-y-2">
            {(stats?.days ?? []).map((d) => (
              <li key={d.date} className="text-sm">
                <div className="flex justify-between">
                  <span className="text-white/80">{dayLabel(d.date)}</span>
                  <span className="text-white/70">
                    {d.count} order{d.count === 1 ? "" : "s"} · <b className="text-white">₹{d.total}</b>
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-white/10">
                  <div className="h-1.5 rounded-full bg-brand-yellow" style={{ width: `${(d.total / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${card} space-y-3`}>
          <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">Most ordered dishes</h2>
          {stats && stats.top.length === 0 && <p className="text-sm text-white/50">No orders yet.</p>}
          <ul className="space-y-2">
            {(stats?.top ?? []).map((t) => (
              <li key={t.name} className="text-sm">
                <div className="flex justify-between">
                  <span className="text-white/80">{t.name}</span>
                  <b>{t.qty}</b>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-white/10">
                  <div className="h-1.5 rounded-full bg-green-400" style={{ width: `${(t.qty / topMax) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {stats && <p className="text-xs text-white/40">Based on the last {stats.loaded} recorded orders.</p>}
        </div>
      </div>
    </section>
  );
}
