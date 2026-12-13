import type { DeliveryZone } from "./content-schema";

const R = 6371;

/** Straight-line distance in km between two points. */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Index of the nearest ring that covers `km`, or -1 when it is beyond the last ring. */
export function zoneIndexFor(zones: DeliveryZone[], km: number): number {
  return zones.findIndex((z) => km <= z.km);
}

const num = (n: number) => String(Number(n.toFixed(1)));

/** "Up to 3 km", "3-5 km" */
export function zoneLabel(zones: DeliveryZone[], i: number): string {
  const z = zones[i];
  if (!z) return "";
  return i === 0 ? `Up to ${num(z.km)} km` : `${num(zones[i - 1].km)}-${num(z.km)} km`;
}

export function zoneLabelHi(zones: DeliveryZone[], i: number): string {
  const z = zones[i];
  if (!z) return "";
  return i === 0 ? `${num(z.km)} किमी तक` : `${num(zones[i - 1].km)}-${num(z.km)} किमी`;
}

/** Short line for the hero and other headlines. */
export function deliveryHeadline(zones: DeliveryZone[]): string {
  const z = zones[0];
  if (!z) return "Free delivery";
  return z.minOrder > 0
    ? `Free delivery within ${num(z.km)} km on orders of ₹${z.minOrder}+`
    : `Free delivery within ${num(z.km)} km`;
}

export type DeliveryCheck = { ok: true } | { ok: false; minOrder: number; short: number };

/** Is an order of `subtotal` rupees accepted for ring `zone`? */
export function checkDelivery(zones: DeliveryZone[], zone: number, subtotal: number): DeliveryCheck {
  const z = zones[zone];
  if (!z) return { ok: false, minOrder: 0, short: 0 };
  if (subtotal >= z.minOrder) return { ok: true };
  return { ok: false, minOrder: z.minOrder, short: z.minOrder - subtotal };
}

export type Fix = { lat: number; lng: number; source: "gps" | "address"; q?: string };

/** Straight-line distance in km from the shop to a customer position. */
export function distanceFromShop(shopLat: number, shopLng: number, lat: number, lng: number): number {
  return haversineKm(shopLat, shopLng, lat, lng);
}

export function validLatLng(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === "number" && typeof lng === "number" &&
    Number.isFinite(lat) && Number.isFinite(lng) &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180
  );
}
