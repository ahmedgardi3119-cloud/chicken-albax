import {
  HIGHLIGHTS,
  MENU,
  type MenuCategory,
  type MenuGroup,
  type MenuItem,
  type Price,
} from "@/data/menu";
import { SITE } from "@/data/site";

export type HighlightData = {
  name: string;
  desc: string;
  from: number;
  tag?: string;
  category: string;
  photo?: string;
};

export type Settings = {
  phoneDisplay: string;
  /** with country code, e.g. +919987016877 */
  phoneTel: string;
  /** digits only, used for wa.me links, e.g. 919987016877 */
  whatsappNumber: string;
  hours: string;
  days: string;
  openHour: number;
  closeHour: number;
  /** delivery rings, nearest first; an order must reach `minOrder` to be delivered within `km` */
  deliveryZones: DeliveryZone[];
  /** shop position; delivery distance is measured from here */
  shopLat: number;
  shopLng: number;
  upiId: string;
  upiName: string;
};

export type DeliveryZone = { km: number; minOrder: number };

export const DEFAULT_ZONES: DeliveryZone[] = [
  { km: 3, minOrder: 0 },
  { km: 5, minOrder: 300 },
  { km: 8, minOrder: 700 },
  { km: 10, minOrder: 1200 },
];

export type Banner = { enabled: boolean; text: string; link: string };
export type Review = { name: string; text: string; stars: number };
export type Coupon = {
  code: string;
  kind: "percent" | "flat";
  value: number;
  minOrder: number;
  active: boolean;
};

export type SiteContent = {
  menu: MenuCategory[];
  highlights: HighlightData[];
  settings: Settings;
  banner: Banner;
  reviews: Review[];
  coupons: Coupon[];
};

export function defaultSettings(): Settings {
  return {
    phoneDisplay: SITE.phoneDisplay,
    phoneTel: SITE.phoneTel,
    whatsappNumber: "919987016877",
    hours: SITE.hours,
    days: SITE.days,
    openHour: SITE.openHour,
    closeHour: SITE.closeHour,
    deliveryZones: DEFAULT_ZONES.map((z) => ({ ...z })),
    // Central Heights, MM Valley Road, Kausa, Mumbra (from a public listing; the owner can correct it in admin)
    shopLat: 19.171554,
    shopLng: 73.027779,
    upiId: "",
    upiName: SITE.name,
  };
}

/** Photos already shipped with the site that the admin can pick from. */
export const PHOTO_OPTIONS: { value: string; label: string }[] = [
  { value: "/hl/crispy.webp", label: "Crispy chicken" },
  { value: "/hl/cheeza.webp", label: "Chicken Cheeza" },
  { value: "/hl/burger.webp", label: "Burger" },
  { value: "/hl/wrap.webp", label: "Wrap" },
  { value: "/hl/fries.webp", label: "Loaded fries" },
  { value: "/hl/drum.webp", label: "Drumsticks" },
  { value: "/hl/platter.webp", label: "Platter" },
  { value: "/menu-bg/buckets.webp", label: "Buckets" },
  { value: "/menu-bg/dips.webp", label: "Dips" },
  { value: "/menu-bg/meals.webp", label: "Meals" },
  { value: "/menu-bg/sandwich.webp", label: "Sandwich" },
  { value: "/menu-bg/shakes.webp", label: "Shakes" },
];

const PHOTO_RE =
  /^(\/(hl|menu-bg)\/[a-z]+\.webp|https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/uploads\/[A-Za-z0-9._-]+)$/;

const HIGHLIGHT_DEFAULTS: Record<string, { category: string; photo: string }> = {
  "Crispy Fried Chicken": { category: "crispy", photo: "/hl/crispy.webp" },
  "Chicken Cheeza": { category: "pizza", photo: "/hl/cheeza.webp" },
  "Zinger & Crispy Burgers": { category: "burgers", photo: "/hl/burger.webp" },
  "Loaded Wraps": { category: "wraps", photo: "/hl/wrap.webp" },
  "Cheesy Loaded Fries": { category: "fries", photo: "/hl/fries.webp" },
  "Chicken Drumsticks": { category: "crispy", photo: "/hl/drum.webp" },
  "Al-Baik Special Platter": { category: "crispy", photo: "/hl/platter.webp" },
};

export function defaultContent(): SiteContent {
  return {
    menu: JSON.parse(JSON.stringify(MENU)) as MenuCategory[],
    highlights: HIGHLIGHTS.map((h) => {
      const extra = HIGHLIGHT_DEFAULTS[h.name] ?? { category: "crispy", photo: "" };
      const out: HighlightData = {
        name: h.name,
        desc: h.desc,
        from: h.from,
        category: extra.category,
      };
      if (h.tag) out.tag = h.tag;
      if (extra.photo) out.photo = extra.photo;
      return out;
    }),
    settings: defaultSettings(),
    banner: { enabled: false, text: "", link: "" },
    reviews: [],
    coupons: [],
  };
}

/* ------------------------------ validation ------------------------------ */

export class ContentError extends Error {}

function text(v: unknown, max: number, field: string, required = false): string {
  const raw = v === undefined || v === null ? "" : v;
  if (typeof raw !== "string") throw new ContentError(`${field}: text required`);
  const s = raw.trim();
  if (required && !s) throw new ContentError(`${field} cannot be empty`);
  if (s.length > max) throw new ContentError(`${field} is too long (max ${max} characters)`);
  return s;
}

function money(v: unknown, field: string): number {
  const n =
    typeof v === "number"
      ? v
      : typeof v === "string" && v.trim() !== ""
        ? Number(v)
        : NaN;
  if (!Number.isFinite(n) || n < 0 || n > 100000) {
    throw new ContentError(`${field}: enter a valid price (0 to 100000)`);
  }
  return Math.round(n * 100) / 100;
}

function list(v: unknown, min: number, max: number, field: string): unknown[] {
  if (!Array.isArray(v)) throw new ContentError(`${field}: a list is required`);
  if (v.length < min) throw new ContentError(`${field}: at least ${min} required`);
  if (v.length > max) throw new ContentError(`${field}: at most ${max} allowed`);
  return v;
}

function record(v: unknown, field: string): Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    throw new ContentError(`${field}: invalid format`);
  }
  return v as Record<string, unknown>;
}

function photo(v: unknown, field: string): string | undefined {
  const s = text(v, 200, field);
  if (!s) return undefined;
  if (!PHOTO_RE.test(s)) throw new ContentError(`${field}: choose a photo from the list`);
  return s;
}

function slug(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
}

function cleanPrice(v: unknown, where: string): Price {
  const o = record(v, where);
  const label = text(o.label, 20, `${where} label`);
  const out: Price = { amount: money(o.amount, `${where} price`) };
  if (label) out.label = label;
  return out;
}

function cleanItem(v: unknown, where: string): MenuItem {
  const o = record(v, where);
  const name = text(o.name, 80, `${where} name`, true);
  const prices = list(o.prices, 1, 8, `${name} prices`).map((p, i) =>
    cleanPrice(p, `${name} price ${i + 1}`),
  );
  const out: MenuItem = { name, prices };
  const note = text(o.note, 400, `${name} note`);
  if (note) out.note = note;
  if (typeof o.veg === "boolean") out.veg = o.veg;
  if (o.isNew === true) out.isNew = true;
  if (o.best === true) out.best = true;
  if (o.recommended === true) out.recommended = true;
  if (o.soldOut === true) out.soldOut = true;
  const ph = photo(o.photo, `${name} photo`);
  if (ph) out.photo = ph;
  return out;
}

export function sanitizeContent(raw: unknown): SiteContent {
  const root = record(raw, "data");
  const used = new Set<string>();
  const menu: MenuCategory[] = list(root.menu, 1, 40, "menu").map((c, ci) => {
    const o = record(c, `category ${ci + 1}`);
    const label = text(o.label, 30, `category ${ci + 1} naam`, true);
    let id = text(o.id, 30, "category id");
    if (id && !/^[a-z0-9-]{1,30}$/.test(id)) throw new ContentError("category id is invalid");
    if (!id) {
      const base = slug(label) || "category";
      id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    }
    if (used.has(id)) throw new ContentError(`"${label}" has a duplicate id`);
    used.add(id);

    const seen = new Set<string>();
    const groups: MenuGroup[] = list(o.groups, 1, 20, `${label} groups`).map((g, gi) => {
      const go = record(g, `${label} group ${gi + 1}`);
      const items = list(go.items, 0, 150, `${label} items`).map((it, ii) =>
        cleanItem(it, `${label} item ${ii + 1}`),
      );
      for (const it of items) {
        for (const pr of it.prices) {
          const key = `${it.name}|${pr.label ?? ""}`;
          if (seen.has(key)) {
            throw new ContentError(
              `"${it.name}" ${label} appears twice in ${label} (same name and size). Rename one of them.`,
            );
          }
          seen.add(key);
        }
      }
      const group: MenuGroup = { items };
      const title = text(go.title, 60, `${label} group title`);
      if (title) group.title = title;
      return group;
    });

    const cat: MenuCategory = { id, label, emoji: text(o.emoji, 12, `${label} emoji`), groups };
    const foot = text(o.footnote, 400, `${label} footnote`);
    if (foot) cat.footnote = foot;
    if (o.hideDiet === true) cat.hideDiet = true;
    const ph = photo(o.photo, `${label} background`);
    if (ph) cat.photo = ph;
    return cat;
  });

  const highlights: HighlightData[] = list(root.highlights, 0, 20, "highlights").map((h, i) => {
    const o = record(h, `highlight ${i + 1}`);
    const name = text(o.name, 60, `highlight ${i + 1} naam`, true);
    const category = text(o.category, 30, `${name} category`, true);
    if (!used.has(category)) throw new ContentError(`${name}: category is not in the menu`);
    const out: HighlightData = {
      name,
      desc: text(o.desc, 300, `${name} description`),
      from: money(o.from, `${name} price`),
      category,
    };
    const tag = text(o.tag, 20, `${name} tag`);
    if (tag) out.tag = tag;
    const ph = photo(o.photo, `${name} photo`);
    if (ph) out.photo = ph;
    return out;
  });

  return {
    menu,
    highlights,
    settings: cleanSettings(root.settings),
    banner: cleanBanner(root.banner),
    reviews: cleanReviews(root.reviews),
    coupons: cleanCoupons(root.coupons),
  };
}

function whole(v: unknown, min: number, max: number, field: string): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new ContentError(`${field}: enter a whole number from ${min} to ${max}`);
  }
  return n;
}

function coord(v: unknown, limit: number, field: string): number | null {
  if (v === undefined || v === null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || Math.abs(n) > limit) {
    throw new ContentError(`${field}: enter a number between -${limit} and ${limit}`);
  }
  return Math.round(n * 1e6) / 1e6;
}

function cleanZones(v: unknown, fallback: DeliveryZone[]): DeliveryZone[] {
  if (v === undefined || v === null) return fallback.map((z) => ({ ...z }));
  const out = list(v, 1, 6, "Delivery zones").map((raw, i) => {
    const o = record(raw, `Delivery zone ${i + 1}`);
    const km = typeof o.km === "number" ? o.km : Number(o.km);
    if (!Number.isFinite(km) || km <= 0 || km > 50) {
      throw new ContentError(`Delivery zone ${i + 1}: distance must be more than 0 and at most 50 km`);
    }
    return {
      km: Math.round(km * 10) / 10,
      minOrder: whole(o.minOrder, 0, 100000, `Delivery zone ${i + 1} minimum order`),
    };
  });
  for (let i = 1; i < out.length; i++) {
    if (out[i].km <= out[i - 1].km) {
      throw new ContentError("Delivery zones: each distance must be larger than the one before it");
    }
  }
  return out;
}

function cleanSettings(v: unknown): Settings {
  const d = defaultSettings();
  if (v === undefined || v === null) return d;
  const o = record(v, "settings");
  const phoneTel = text(o.phoneTel, 20, "Phone (for calls)", true).replace(/[\s-]/g, "");
  if (!/^\+?[0-9]{10,15}$/.test(phoneTel)) {
    throw new ContentError("Invalid phone number (include the country code, e.g. +919987016877)");
  }
  const whatsappNumber = text(o.whatsappNumber, 20, "WhatsApp number", true).replace(/[^0-9]/g, "");
  if (!/^[0-9]{10,15}$/.test(whatsappNumber)) {
    throw new ContentError("Invalid WhatsApp number (include the country code, e.g. 919987016877)");
  }
  const upiId = text(o.upiId, 60, "UPI ID");
  if (upiId && !/^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/.test(upiId)) {
    throw new ContentError("Invalid UPI ID (e.g. name@okhdfcbank)");
  }
  const zones = cleanZones(o.deliveryZones, d.deliveryZones);
  // missing in older saves: use the default shop position
  const shopLat = coord(o.shopLat, 90, "Shop latitude") ?? d.shopLat;
  const shopLng = coord(o.shopLng, 180, "Shop longitude") ?? d.shopLng;
  return {
    phoneDisplay: text(o.phoneDisplay, 30, "Phone (displayed)", true),
    phoneTel,
    whatsappNumber,
    hours: text(o.hours, 40, "Timing", true),
    days: text(o.days, 40, "Days", true),
    openHour: whole(o.openHour, 0, 23, "Opening hour"),
    closeHour: whole(o.closeHour, 1, 24, "Closing hour"),
    deliveryZones: zones,
    shopLat,
    shopLng,
    upiId,
    upiName: text(o.upiName, 40, "UPI name") || d.upiName,
  };
}

function cleanBanner(v: unknown): Banner {
  if (v === undefined || v === null) return { enabled: false, text: "", link: "" };
  const o = record(v, "banner");
  const enabled = o.enabled === true;
  const bannerText = text(o.text, 140, "Banner text", enabled);
  const link = text(o.link, 200, "Banner link");
  if (link && !/^(\/|https:\/\/)/.test(link)) {
    throw new ContentError('Banner link must start with "/" or "https://"');
  }
  return { enabled, text: bannerText, link };
}

function cleanReviews(v: unknown): Review[] {
  if (v === undefined || v === null) return [];
  return list(v, 0, 20, "reviews").map((r, i) => {
    const o = record(r, `review ${i + 1}`);
    return {
      name: text(o.name, 40, `review ${i + 1} naam`, true),
      text: text(o.text, 300, `review ${i + 1} text`, true),
      stars: whole(o.stars, 1, 5, `review ${i + 1} stars`),
    };
  });
}

function cleanCoupons(v: unknown): Coupon[] {
  if (v === undefined || v === null) return [];
  const seen = new Set<string>();
  return list(v, 0, 20, "coupons").map((c, i) => {
    const o = record(c, `coupon ${i + 1}`);
    const code = text(o.code, 15, `coupon ${i + 1} code`, true).toUpperCase();
    if (!/^[A-Z0-9]{3,15}$/.test(code)) {
      throw new ContentError(`Coupon "${code}": letters and numbers only (3 to 15 characters)`);
    }
    if (seen.has(code)) throw new ContentError(`Coupon "${code}" appears twice`);
    seen.add(code);
    const kind = o.kind === "flat" ? "flat" : "percent";
    const value = money(o.value, `${code} value`);
    if (kind === "percent" && (value < 1 || value > 90)) {
      throw new ContentError(`${code}: percent must be between 1 and 90`);
    }
    if (kind === "flat" && (value < 1 || value > 5000)) {
      throw new ContentError(`${code}: flat discount must be between 1 and 5000`);
    }
    return { code, kind, value, minOrder: money(o.minOrder ?? 0, `${code} minimum order`), active: o.active !== false };
  });
}
