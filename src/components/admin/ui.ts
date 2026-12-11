import type { SiteContent } from "@/lib/content-schema";

export const input =
  "w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white outline-none ring-1 ring-white/10 focus:ring-brand-yellow";
export const card = "rounded-xl bg-white/5 p-3 ring-1 ring-white/10";
export const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-30";
export const addBtn =
  "inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20 disabled:opacity-40";

export type Upd = (fn: (d: SiteContent) => void) => void;

export function num(v: string): number {
  return v === "" ? NaN : Number(v);
}
export function val(n: number): number | "" {
  return Number.isFinite(n) ? n : "";
}
