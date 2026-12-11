import { list, put } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { defaultContent, sanitizeContent, type SiteContent } from "./content-schema";

const PATH = "site-content.json";
export const CONTENT_TAG = "site-content";

/** Reads the saved content. Throws when storage is unreachable. */
export async function loadContentStrict(): Promise<{ content: SiteContent; saved: boolean }> {
  const { blobs } = await list({ prefix: PATH, limit: 5 });
  const hit = blobs.find((b) => b.pathname === PATH);
  if (!hit) return { content: defaultContent(), saved: false };
  // unique query string so the CDN never hands back an older copy
  const res = await fetch(`${hit.url}?v=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`content fetch failed (${res.status})`);
  return { content: sanitizeContent(await res.json()), saved: true };
}

async function loadContentOrDefault(): Promise<SiteContent> {
  try {
    return (await loadContentStrict()).content;
  } catch {
    return defaultContent();
  }
}

/** What the public pages use: cached, and falls back to the built-in menu. */
export const getContent = unstable_cache(loadContentOrDefault, ["site-content-v1"], {
  tags: [CONTENT_TAG],
  revalidate: 300,
});

export async function saveContent(content: SiteContent): Promise<void> {
  // allowOverwrite exists only in newer @vercel/blob versions (older ones overwrite
  // by default), so the options live in a variable to keep both type-checking.
  const options = {
    access: "public" as const,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  };
  await put(PATH, JSON.stringify(content), options);
}
