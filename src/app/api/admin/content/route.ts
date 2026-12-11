import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { ContentError, sanitizeContent } from "@/lib/content-schema";
import { CONTENT_TAG, loadContentStrict, saveContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  try {
    const { content, saved } = await loadContentStrict();
    return NextResponse.json({ content, saved });
  } catch {
    return NextResponse.json({ error: "Could not read data from storage." }, { status: 502 });
  }
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    const content = sanitizeContent(body);
    await saveContent(content);
    revalidateTag(CONTENT_TAG);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, content });
  } catch (e) {
    if (e instanceof ContentError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
}
