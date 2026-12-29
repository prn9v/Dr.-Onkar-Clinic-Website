import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { loadEnv } from "./env";

async function main() {
  loadEnv();
  await connectDb();
  console.log("Records added:", await seedDatabase());
  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
