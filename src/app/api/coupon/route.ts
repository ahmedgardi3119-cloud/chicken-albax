import { NextResponse } from "next/server";
import { getContent } from "@/lib/content-store";
import { OrderError, parseItems, priceOrder } from "@/lib/pricing";
import { clientIp, limited } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (limited(`coupon:${clientIp(req)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Bahut zyada koshish. Thodi der baad try karo." }, { status: 429 });
  }
  let body: { code?: unknown; items?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Galat request." }, { status: 400 });
  }
  const code = typeof body.code === "string" ? body.code.slice(0, 20) : "";
  if (!code.trim()) return NextResponse.json({ error: "Coupon code likho." }, { status: 400 });
  try {
    const { menu, coupons } = await getContent();
    const p = priceOrder(menu, coupons, parseItems(body.items), code);
    return NextResponse.json({ ok: true, code: p.coupon, discount: p.discount, subtotal: p.subtotal, total: p.total });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "Coupon check nahi ho paya." }, { status: 500 });
  }
}
