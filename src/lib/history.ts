import type { CartLine } from "@/context/CartContext";

export type PastOrder = { at: string; mode: "delivery" | "pickup"; lines: CartLine[]; total: number };
export type Profile = { name: string; phone: string; address: string };

const HISTORY_KEY = "albax-orders-v1";
const PROFILE_KEY = "albax-profile-v1";
const KEEP = 5;

export function readHistory(): PastOrder[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const v: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(v)) return [];
    return v.filter(
      (o): o is PastOrder =>
        typeof o === "object" && o !== null &&
        typeof (o as PastOrder).at === "string" &&
        typeof (o as PastOrder).total === "number" &&
        Array.isArray((o as PastOrder).lines)
    );
  } catch {
    return [];
  }
}

export function saveOrder(o: PastOrder): void {
  try {
    const next = [o, ...readHistory()].slice(0, KEEP);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
}

export function readProfile(): Profile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    const v = raw ? (JSON.parse(raw) as Partial<Profile>) : null;
    if (!v) return null;
    return {
      name: typeof v.name === "string" ? v.name : "",
      phone: typeof v.phone === "string" ? v.phone : "",
      address: typeof v.address === "string" ? v.address : "",
    };
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}
