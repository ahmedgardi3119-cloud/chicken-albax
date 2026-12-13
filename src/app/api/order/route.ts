import { put } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getContent } from "@/lib/content-store";
import { checkDelivery, distanceFromShop, validLatLng, zoneIndexFor, zoneLabel } from "@/lib/delivery";
import { OrderError, parseItems, priceOrder } from "@/lib/pricing";
import { clientIp, limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "";
}

/** Records an order for the admin list. The WhatsApp message is what the customer actually sends. */
export async function POST(req: Request) {
  if (limited(`order:${clientIp(req)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Bahut zyada orders. Thodi der baad try karo." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Galat request." }, { status: 400 });
  }
  const name = text(body.name, 60);
  const phone = text(body.phone, 16).replace(/\D/g, "");
  const mode = body.mode === "pickup" ? "pickup" : "delivery";
  const address = text(body.address, 200);
  if (!name || !/^[6-9]\d{9}$/.test(phone) || (mode === "delivery" && !address)) {
    return NextResponse.json({ error: "Naam, phone aur address zaroori hain." }, { status: 400 });
  }
  try {
    const { menu, coupons, settings } = await getContent();
    const p = priceOrder(menu, coupons, parseItems(body.items), text(body.coupon, 20));
    let zone = "";
    let distanceKm = 0;
    let map = "";
    if (mode === "delivery") {
      if (!validLatLng(body.lat, body.lng)) throw new OrderError("We need your location to check the delivery distance.");
      const lat = body.lat as number;
      const lng = body.lng as number;
      distanceKm = Math.round(distanceFromShop(settings.shopLat, settings.shopLng, lat, lng) * 10) / 10;
      const z = zoneIndexFor(settings.deliveryZones, distanceFromShop(settings.shopLat, settings.shopLng, lat, lng));
      if (z < 0) throw new OrderError("This address is outside our delivery range.");
      const c = checkDelivery(settings.deliveryZones, z, p.subtotal);
      if (!c.ok) throw new OrderError(`Delivery from this distance needs an order of at least ₹${c.minOrder}.`);
      zone = zoneLabel(settings.deliveryZones, z);
      map = `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
    }
    const createdAt = new Date().toISOString();
    const order = {
      id: randomBytes(3).toString("hex").toUpperCase(),
      createdAt,
      mode,
      payment: body.payment === "upi" ? "upi" : "cod",
      name,
      phone,
      address: mode === "delivery" ? address : "",
      zone,
      distanceKm,
      map,
      note: text(body.note, 200),
      ...p,
    };
    const options = { access: "public" as const, addRandomSuffix: true, contentType: "application/json" };
    await put(`orders/${createdAt.slice(0, 10)}-${Date.now()}.json`, JSON.stringify(order), options);
    return NextResponse.json({ ok: true, id: order.id, total: p.total, discount: p.discount });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "Order save nahi hua." }, { status: 500 });
  }
}
