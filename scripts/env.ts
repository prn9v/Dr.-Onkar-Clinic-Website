import { existsSync } from "node:fs";

/** Loads the file named after the command, for example "npm run db:seed -- .env.launch". Without a name, .env.local if it exists. */
export function loadEnv() {
  const named = process.argv[2];
  if (named || existsSync(".env.local")) process.loadEnvFile(named ?? ".env.local");
}
