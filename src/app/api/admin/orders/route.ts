import { del, list } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { buildStats, type StoredOrder } from "@/lib/order-stats";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  try {
    // order files are named orders/<date>-<time>-<suffix>, so sorting names sorts by time
    const names: { pathname: string; url: string }[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 5; page++) {
      const r = await list({ prefix: "orders/", limit: 1000, cursor });
      names.push(...r.blobs.map((b) => ({ pathname: b.pathname, url: b.url })));
      if (!r.hasMore || !r.cursor) break;
      cursor = r.cursor;
    }
    const newest = names.sort((a, b) => (a.pathname < b.pathname ? 1 : -1)).slice(0, 300);
    const rows: StoredOrder[] = [];
    for (let i = 0; i < newest.length; i += 25) {
      const part = await Promise.all(
        newest.slice(i, i + 25).map(async (b) => {
          try {
            const r = await fetch(b.url, { cache: "no-store" });
            if (!r.ok) return null;
            return { ...(await r.json()), path: b.pathname } as StoredOrder;
          } catch {
            return null;
          }
        })
      );
      for (const o of part) if (o) rows.push(o);
    }
    return NextResponse.json(buildStats(rows));
  } catch {
    return NextResponse.json({ error: "Could not load orders." }, { status: 502 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  let path = "";
  try {
    const b = (await req.json()) as { path?: unknown };
    path = typeof b.path === "string" ? b.path : "";
  } catch {
    /* handled below */
  }
  if (!path.startsWith("orders/") || path.includes("..")) {
    return NextResponse.json({ error: "Invalid order." }, { status: 400 });
  }
  try {
    const { blobs } = await list({ prefix: path, limit: 5 });
    const hit = blobs.find((b) => b.pathname === path);
    if (hit) await del(hit.url);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete." }, { status: 500 });
  }
}
