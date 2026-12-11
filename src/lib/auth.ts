import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "albax_admin";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

export function authConfigured(): boolean {
  return !!process.env.ADMIN_PASSWORD && (process.env.ADMIN_SECRET ?? "").length >= 16;
}

function sign(payload: string): string {
  return createHmac("sha256", process.env.ADMIN_SECRET ?? "").update(payload).digest("base64url");
}

export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function makeToken(): string {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${exp}.${sign(exp)}`;
}

export function validToken(token: string | undefined): boolean {
  if (!token || !authConfigured()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  const n = Number(exp);
  if (!Number.isFinite(n) || n < Date.now() / 1000) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(exp));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return validToken(jar.get(COOKIE)?.value);
}

/* very small brute-force guard (per server instance) */
const fails = new Map<string, { n: number; at: number }>();
const WINDOW = 10 * 60 * 1000;

export function tooManyAttempts(ip: string): boolean {
  const f = fails.get(ip);
  if (!f) return false;
  if (Date.now() - f.at > WINDOW) {
    fails.delete(ip);
    return false;
  }
  return f.n >= 5;
}
export function recordFail(ip: string): void {
  const f = fails.get(ip);
  fails.set(ip, { n: f && Date.now() - f.at <= WINDOW ? f.n + 1 : 1, at: Date.now() });
}
export function clearFails(ip: string): void {
  fails.delete(ip);
}
