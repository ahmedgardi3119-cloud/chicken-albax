import { NextResponse } from "next/server";
import {
  COOKIE,
  SESSION_SECONDS,
  authConfigured,
  clearFails,
  makeToken,
  recordFail,
  tooManyAttempts,
} from "@/lib/auth";
import { verifyLogin } from "@/lib/password-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!authConfigured()) {
    return NextResponse.json({ error: "Admin is not set up yet." }, { status: 503 });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (tooManyAttempts(ip)) {
    return NextResponse.json(
      { error: "Too many wrong attempts. Try again in 10 minutes." },
      { status: 429 },
    );
  }
  let password = "";
  try {
    const body: unknown = await req.json();
    if (body && typeof body === "object") {
      const p = (body as Record<string, unknown>).password;
      if (typeof p === "string") password = p;
    }
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  let ok = false;
  try {
    ok = await verifyLogin(password);
  } catch {
    return NextResponse.json(
      { error: "Storage is not available right now. Try again in a little while." },
      { status: 503 },
    );
  }
  if (!ok) {
    recordFail(ip);
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  clearFails(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, makeToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}
