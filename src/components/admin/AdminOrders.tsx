"use client";

import { MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";
import { istDate, type OrderStats, type StoredOrder } from "@/lib/order-stats";
import { card, iconBtn } from "./ui";

function time(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(+d) ? "" : d.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export function dayLabel(date: string): string {
  const d = new Date(`${date}T12:00:00+05:30`);
  return Number.isNaN(+d)
    ? date
    : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

export default function AdminOrders({
  stats,
  err,
  busy,
  reload,
  remove,
}: {
  stats: OrderStats | null;
  err: string;
  busy: boolean;
  reload: () => void;
  remove: (o: StoredOrder) => void;
}) {
  const groups: { date: string; rows: StoredOrder[] }[] = [];
  for (const o of stats?.orders ?? []) {
    const d = istDate(o.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.date === d) last.rows.push(o);
    else groups.push({ date: d, rows: [o] });
  }
  const totalFor = (date: string) => stats?.days.find((x) => x.date === date);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-white/50">
          Orders that customers send on WhatsApp also appear here, grouped by day (India time). The real confirmation still happens on WhatsApp.
        </p>
        <button type="button" className={iconBtn} onClick={reload} disabled={busy} aria-label="Refresh">
          <RefreshCw size={16} className={busy ? "animate-spin" : ""} />
        </button>
      </div>
      {err && <p className="rounded-lg bg-red-500/20 p-3 text-sm text-red-300">{err}</p>}
      {stats && groups.length === 0 && !err && (
        <p className="rounded-lg bg-white/5 p-4 text-center text-sm text-white/60">No orders recorded yet.</p>
      )}
      {groups.map((g) => {
        const t = totalFor(g.date);
        const count = t ? t.count : g.rows.length;
        const sum = t ? t.total : g.rows.reduce((n, o) => n + o.total, 0);
        return (
          <div key={g.date} className="space-y-2">
            <div className="flex items-center justify-between rounded-lg bg-brand-yellow/15 px-3 py-2">
              <span className="font-semibold text-brand-yellow">{dayLabel(g.date)}</span>
              <span className="text-sm font-semibold">
                {count} order{count === 1 ? "" : "s"} · ₹{sum}
              </span>
            </div>
            {g.rows.map((o) => (
              <div key={o.path} className={`${card} space-y-2`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      #{o.id} · {o.name}
                    </p>
                    <p className="text-xs text-white/50">
                      {time(o.createdAt)} · {o.mode === "pickup" ? "Pickup" : `Delivery${o.zone ? ` (${o.distanceKm ?? ""} km, ${o.zone})` : ""}`} · {o.payment === "upi" ? "UPI" : "Cash"}
                    </p>
                  </div>
                  <p className="font-display text-2xl text-brand-yellow">₹{o.total}</p>
                </div>
                <ul className="text-sm text-white/80">
                  {o.lines.map((l, i) => (
                    <li key={i}>
                      {l.qty}× {l.name}
                      {l.label ? ` (${l.label})` : ""}
                    </li>
                  ))}
                </ul>
                {o.discount > 0 && (
                  <p className="text-xs text-green-400">Coupon {o.coupon}: -₹{o.discount} (subtotal ₹{o.subtotal})</p>
                )}
                {o.address && (
                  <p className="text-xs text-white/70">
                    Address: {o.address}
                    {o.map && (
                      <>
                        {" "}
                        <a href={o.map} target="_blank" rel="noopener noreferrer" className="text-brand-yellow underline">
                          Open on map
                        </a>
                      </>
                    )}
                  </p>
                )}
                {o.note && <p className="text-xs text-white/70">Note: {o.note}</p>}
                <div className="flex items-center gap-2">
                  <a href={`tel:+91${o.phone}`} className={iconBtn} aria-label="Call">
                    <Phone size={16} />
                  </a>
                  <a href={`https://wa.me/91${o.phone}`} target="_blank" rel="noopener noreferrer" className={iconBtn} aria-label="WhatsApp">
                    <MessageCircle size={16} />
                  </a>
                  <span className="text-xs text-white/50">{o.phone}</span>
                  <button type="button" className={`${iconBtn} ml-auto`} onClick={() => remove(o)} aria-label="Delete order">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
