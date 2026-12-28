import "server-only";
import { createHmac } from "node:crypto";
import { RateLimitModel } from "@/models/enquiry";
import { connectDb } from "./db";

/** Counts one attempt and says whether it is still allowed. Mobiles and IP addresses are stored only as keyed hashes. */
export async function allowAttempt(scope: string, subject: string, limit: number, windowMs: number, now = Date.now()) {
  const secret = process.env.APP_SECRET;
  if (!secret) throw new Error("APP_SECRET is not set");
  await connectDb();
  await RateLimitModel.init();
  const window = Math.floor(now / windowMs);
  const key = `${scope}:${createHmac("sha256", secret).update(subject).digest("hex")}:${window}`;
  const count = () =>
    RateLimitModel.findOneAndUpdate(
      { key },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
  // Two first attempts at the same moment can both try to insert. The loser simply counts again.
  const record = await count().catch((error: { code?: number }) => {
    if (error.code === 11000) return count();
    throw error;
  });
  return (record?.count ?? 1) <= limit;
}
