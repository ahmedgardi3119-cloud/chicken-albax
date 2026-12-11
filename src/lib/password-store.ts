import { del, list, put } from "@vercel/blob";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { checkPassword } from "./auth";

const PREFIX = "auth/admin-password";

type PasswordRecord = { salt: string; hash: string };

function derive(password: string, saltHex: string): Buffer {
  return scryptSync(password, Buffer.from(saltHex, "hex"), 32, { N: 16384, r: 8, p: 1 });
}

/** The changed password (if any). Throws when storage is unreachable. */
async function loadRecord(): Promise<PasswordRecord | null> {
  const { blobs } = await list({ prefix: PREFIX, limit: 20 });
  if (blobs.length === 0) return null;
  const newest = [...blobs].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  )[0];
  const res = await fetch(`${newest.url}?v=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("password record fetch failed");
  const json: unknown = await res.json();
  if (typeof json === "object" && json !== null) {
    const o = json as Record<string, unknown>;
    if (typeof o.salt === "string" && typeof o.hash === "string") {
      return { salt: o.salt, hash: o.hash };
    }
  }
  throw new Error("password record invalid");
}

/** Checks the saved (changed) password, or the ADMIN_PASSWORD env value if never changed. */
export async function verifyLogin(input: string): Promise<boolean> {
  const rec = await loadRecord();
  if (!rec) return checkPassword(input);
  const a = derive(input, rec.salt);
  const b = Buffer.from(rec.hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function setPassword(next: string): Promise<void> {
  const salt = randomBytes(16).toString("hex");
  const record: PasswordRecord = { salt, hash: derive(next, salt).toString("hex") };
  const before = await list({ prefix: PREFIX, limit: 50 });
  // random suffix keeps the file's address unguessable; it is never sent to the browser
  const options = {
    access: "public" as const,
    addRandomSuffix: true,
    contentType: "application/json",
  };
  await put(`${PREFIX}.json`, JSON.stringify(record), options);
  if (before.blobs.length > 0) await del(before.blobs.map((b) => b.url));
}
