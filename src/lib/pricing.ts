import type { MenuCategory } from "@/data/menu";
import type { Coupon } from "./content-schema";

export class OrderError extends Error {}

export type OrderItemIn = { key: string; qty: number };
export type PricedLine = { key: string; name: string; label: string; price: number; qty: number };
export type Priced = {
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  total: number;
  coupon: string;
};

const MAX_QTY = 20;
const MAX_LINES = 40;

/** Reads a client cart (keys + quantities only) and prices it from the live menu. */
export function parseItems(raw: unknown): OrderItemIn[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new OrderError("Cart khaali hai.");
  if (raw.length > MAX_LINES) throw new OrderError("Cart mein bahut zyada items hain.");
  const seen = new Set<string>();
  return raw.map((r) => {
    const o = (typeof r === "object" && r !== null ? r : {}) as Record<string, unknown>;
    const key = typeof o.key === "string" ? o.key : "";
    const qty = o.qty;
    if (!key || key.length > 200 || seen.has(key)) throw new OrderError("Cart mein galat item hai.");
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      throw new OrderError("Quantity 1 se 20 ke beech honi chahiye.");
    }
    seen.add(key);
    return { key, qty };
  });
}

export function discountFor(c: Coupon, subtotal: number): number {
  const raw = c.kind === "percent" ? Math.round((subtotal * c.value) / 100) : c.value;
  return Math.max(0, Math.min(subtotal, raw));
}

export function priceOrder(
  menu: MenuCategory[],
  coupons: Coupon[],
  items: OrderItemIn[],
  couponCode: string
): Priced {
  const index = new Map<string, { name: string; label: string; price: number; soldOut: boolean }>();
  for (const c of menu)
    for (const g of c.groups)
      for (const it of g.items)
        for (const pr of it.prices)
          index.set(`${c.id}|${it.name}|${pr.label ?? ""}`, {
            name: it.name,
            label: pr.label ?? "",
            price: pr.amount,
            soldOut: !!it.soldOut,
          });

  const lines: PricedLine[] = items.map((i) => {
    const hit = index.get(i.key);
    if (!hit) throw new OrderError("Ek item ab menu mein nahi hai. Cart refresh karke dobara try karo.");
    if (hit.soldOut) throw new OrderError(`"${hit.name}" abhi sold out hai.`);
    return { key: i.key, name: hit.name, label: hit.label, price: hit.price, qty: i.qty };
  });
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);

  let discount = 0;
  let coupon = "";
  const code = couponCode.trim().toUpperCase();
  if (code) {
    const c = coupons.find((x) => x.active && x.code === code);
    if (!c) throw new OrderError("Ye coupon code sahi nahi hai.");
    if (subtotal < c.minOrder) {
      throw new OrderError(`Is coupon ke liye ₹${c.minOrder} ya usse upar ka order chahiye.`);
    }
    discount = discountFor(c, subtotal);
    coupon = c.code;
  }
  return { lines, subtotal, discount, total: subtotal - discount, coupon };
}
