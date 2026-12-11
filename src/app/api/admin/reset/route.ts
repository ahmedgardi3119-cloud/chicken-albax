import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { defaultContent } from "@/lib/content-schema";
import { CONTENT_TAG, saveContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  try {
    const content = defaultContent();
    await saveContent(content);
    revalidateTag(CONTENT_TAG);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, content });
  } catch {
    return NextResponse.json({ error: "Could not reset." }, { status: 500 });
  }
}
