import { existsSync } from "node:fs";
import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  await connectDb();
  console.log("Records added:", await seedDatabase());
  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
