import { spawn } from "node:child_process";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";

/**
 * Runs the whole site, booking included, with a temporary database that is thrown away at the end.
 * "npm run demo" starts the development server. Other arguments go to Next.js, for example "start -p 3100".
 */
async function main() {
  const port = Number(process.env.DEMO_DB_PORT) || undefined;
  const database = await MongoMemoryServer.create({ instance: { port } });
  const uri = database.getUri("clinic-demo");
  await connectDb(uri);
  await seedDatabase();
  await mongoose.disconnect();

  const args = process.argv.slice(2);
  const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", ...(args.length ? args : ["dev"])], {
    stdio: "inherit",
    env: { ...process.env, MONGODB_URI: uri, APP_SECRET: "demo-only", CRON_SECRET: "demo-only", BOOKING_DEMO: "true" },
  });
  const stop = () => next.kill();
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  next.on("exit", async (code) => {
    await database.stop();
    process.exit(code ?? 0);
  });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
