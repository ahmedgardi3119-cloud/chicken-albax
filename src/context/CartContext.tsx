"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { MenuCategory } from "@/data/menu";

export type CartLine = {
  key: string;
  name: string;
  label?: string;
  price: number;
  qty: number;
};

export type NewLine = Omit<CartLine, "qty">;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  qtyOf: (key: string) => number;
  add: (line: NewLine) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** replaces the cart with a saved one (e.g. a past order); returns how many items are no longer available */
  restore: (saved: CartLine[]) => number;
};

const STORAGE_KEY = "albax-cart-v1";
const MAX_QTY = 20;

const CartContext = createContext<CartContextValue | null>(null);

function isLine(v: unknown): v is CartLine {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.key === "string" &&
    typeof o.name === "string" &&
    (o.label === undefined || typeof o.label === "string") &&
    typeof o.price === "number" &&
    Number.isFinite(o.price) &&
    typeof o.qty === "number" &&
    Number.isInteger(o.qty) &&
    o.qty >= 1 &&
    o.qty <= MAX_QTY
  );
}

/** Keeps a saved cart honest: drops items no longer on the menu and refreshes prices. */
function syncWithMenu(saved: CartLine[], menu: MenuCategory[]): CartLine[] {
  const current = new Map<string, number>();
  for (const c of menu)
    for (const g of c.groups)
      for (const it of g.items)
        for (const pr of it.soldOut ? [] : it.prices)
          current.set(`${c.id}|${it.name}|${pr.label ?? ""}`, pr.amount);
  return saved.flatMap((l) => {
    const price = current.get(l.key);
    return price === undefined ? [] : [{ ...l, price }];
  });
}

export function CartProvider({
  children,
  menu,
}: {
  children: ReactNode;
  menu: MenuCategory[];
}) {
  const menuRef = useRef(menu);
  menuRef.current = menu;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // restore a saved cart (browser storage can be unavailable, so every access is guarded)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(syncWithMenu(parsed.filter(isLine), menuRef.current));
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, ready]);

  const add = useCallback((line: NewLine) => {
    setLines((prev) => {
      const found = prev.find((l) => l.key === line.key);
      if (found) {
        return prev.map((l) =>
          l.key === line.key ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l
        );
      }
      return [...prev, { ...line, qty: 1 }];
    });
  }, []);

  const inc = useCallback((key: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l
      )
    );
  }, []);

  const dec = useCallback((key: string) => {
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0)
    );
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const restore = useCallback((saved: CartLine[]) => {
    const kept = syncWithMenu(saved.filter(isLine), menuRef.current);
    setLines(kept);
    return saved.length - kept.length;
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const total = lines.reduce((n, l) => n + l.qty * l.price, 0);
    const qtyOf = (key: string) => lines.find((l) => l.key === key)?.qty ?? 0;
    return { lines, count, total, open, setOpen, qtyOf, add, inc, dec, remove, clear, restore };
  }, [lines, open, add, inc, dec, remove, clear, restore]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
