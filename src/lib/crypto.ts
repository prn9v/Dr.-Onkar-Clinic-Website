import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** The purpose is part of the hash, so a value made for one use is worthless for another. */
export function keyedHash(purpose: string, value: string) {
  const secret = process.env.APP_SECRET;
  if (!secret) throw new Error("APP_SECRET is not set");
  return createHmac("sha256", secret).update(`${purpose}:${value}`).digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const [left, right] = [Buffer.from(a), Buffer.from(b)];
  return left.length === right.length && timingSafeEqual(left, right);
}

type TokenPurpose = "hold" | "manage";

/** A link that can be rebuilt at any time, for example by the reminder job. Raising the version cancels old links. */
export const signToken = (purpose: TokenPurpose, id: string, version = 0) =>
  `${id}.${version}.${keyedHash(purpose, `${id}.${version}`)}`;

export function readToken(purpose: TokenPurpose, token: unknown) {
  const match = typeof token === "string" ? /^([a-f0-9]{24})\.(\d{1,6})\.([\w-]{43})$/.exec(token) : null;
  if (!match) return null;
  const [, id = "", version = "", signature = ""] = match;
  return safeEqual(signature, keyedHash(purpose, `${id}.${version}`)) ? { id, version: Number(version) } : null;
}
