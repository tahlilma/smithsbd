import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET || "dev-only-secret-change-me";
export const ADMIN_COOKIE = "smiths_admin";
export const CUSTOMER_COOKIE = "smiths_customer";

const sign = (value: string) => value + "." + crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
function verify(token?: string) {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  if (i < 0) return null;
  const value = token.slice(0, i);
  const a = Buffer.from(sign(value));
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? value : null;
}

const cookieOpts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

export async function setSession(name: string, value: string, maxAgeDays = 14) {
  (await cookies()).set(name, sign(value + "|" + (Date.now() + maxAgeDays * 864e5)), { ...cookieOpts, maxAge: maxAgeDays * 86400 });
}
export async function clearSession(name: string) {
  (await cookies()).delete(name);
}
export async function getSession(name: string) {
  const v = verify((await cookies()).get(name)?.value);
  if (!v) return null;
  const [value, exp] = v.split("|");
  return Number(exp) > Date.now() ? value : null;
}

export const isAdmin = async () => (await getSession(ADMIN_COOKIE)) === "admin";
export function checkAdminPassword(pw: string) {
  const expected = process.env.ADMIN_PASSWORD || "smiths-admin";
  const a = crypto.createHash("sha256").update(pw).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(pw, salt, 64).toString("hex");
}
export function checkPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const test = crypto.scryptSync(pw, salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, "hex"));
}
