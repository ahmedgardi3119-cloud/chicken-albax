export type StoredOrder = {
  id: string;
  path: string;
  createdAt: string;
  mode: "delivery" | "pickup";
  payment: "cod" | "upi";
  name: string;
  phone: string;
  address: string;
  zone?: string;
  distanceKm?: number;
  map?: string;
  note: string;
  coupon: string;
  discount: number;
  subtotal: number;
  total: number;
  lines: { name: string; label: string; qty: number; price: number }[];
};

export type DayTotal = { date: string; count: number; total: number };
export type TopDish = { name: string; qty: number };
export type OrderStats = {
  orders: StoredOrder[];
  days: DayTotal[];
  top: TopDish[];
  today: { count: number; total: number };
  week: { count: number; total: number };
  loaded: number;
};

const IST_MS = 5.5 * 60 * 60 * 1000;

/** Calendar day (YYYY-MM-DD) in India time. */
export function istDate(iso: string | number | Date): string {
  const t = +new Date(iso);
  return Number.isNaN(t) ? "" : new Date(t + IST_MS).toISOString().slice(0, 10);
}

export function buildStats(all: StoredOrder[], now = Date.now(), dayCount = 14): OrderStats {
  const sorted = [...all].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const byDay = new Map<string, DayTotal>();
  for (const o of sorted) {
    const d = istDate(o.createdAt);
    if (!d) continue;
    const cur = byDay.get(d) ?? { date: d, count: 0, total: 0 };
    cur.count += 1;
    cur.total += o.total;
    byDay.set(d, cur);
  }
  const days: DayTotal[] = [];
  for (let i = 0; i < dayCount; i++) {
    const d = istDate(now - i * 86_400_000);
    days.push(byDay.get(d) ?? { date: d, count: 0, total: 0 });
  }
  const dishes = new Map<string, number>();
  for (const o of sorted) for (const l of o.lines) dishes.set(l.name, (dishes.get(l.name) ?? 0) + l.qty);
  const top = [...dishes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, qty]) => ({ name, qty }));
  const week = days.slice(0, 7).reduce((a, d) => ({ count: a.count + d.count, total: a.total + d.total }), { count: 0, total: 0 });
  return {
    orders: sorted.slice(0, 60),
    days,
    top,
    today: { count: days[0].count, total: days[0].total },
    week,
    loaded: sorted.length,
  };
}
