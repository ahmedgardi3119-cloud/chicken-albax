import { NextResponse } from "next/server";
import { clearFails, isAdmin, recordFail, tooManyAttempts } from "@/lib/auth";
import { setPassword, verifyLogin } from "@/lib/password-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (tooManyAttempts(ip)) {
    return NextResponse.json({ error: "Too many wrong attempts. Try again later." }, { status: 429 });
  }
  let current = "";
  let next = "";
  try {
    const body: unknown = await req.json();
    if (body && typeof body === "object") {
      const o = body as Record<string, unknown>;
      if (typeof o.current === "string") current = o.current;
      if (typeof o.next === "string") next = o.next;
    }
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (next.length < 8 || next.length > 100) {
    return NextResponse.json(
      { error: "The new password must be 8 to 100 characters." },
      { status: 400 },
    );
  }
  let ok = false;
  try {
    ok = await verifyLogin(current);
  } catch {
    return NextResponse.json({ error: "Storage is not available right now." }, { status: 503 });
  }
  if (!ok) {
    recordFail(ip);
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "The current password is wrong." }, { status: 401 });
  }
  clearFails(ip);
  try {
    await setPassword(next);
  } catch {
    return NextResponse.json({ error: "Could not save the password." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
