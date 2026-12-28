import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import mongoose from "mongoose";
import { hashPassword, PASSWORD_MIN } from "@/lib/admin/password";
import { connectDb } from "@/lib/db";
import { UserModel } from "@/models/admin";

/** Creates the first owner. Everyone else is added in the admin panel. The password is typed here and is never shown. */
async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  await connectDb();
  let hidden = false;
  const output = new Writable({ write: (chunk, _, done) => { if (!hidden) process.stdout.write(chunk); done(); } });
  const prompt = createInterface({ input: process.stdin, output, terminal: true });
  const askHidden = async (question: string) => {
    process.stdout.write(question);
    hidden = true;
    const answer = await prompt.question("");
    hidden = false;
    process.stdout.write("\n");
    return answer;
  };
  try {
    const name = (await prompt.question("Name: ")).trim();
    const login = (await prompt.question("Login name (small letters, numbers, . _ @ -): ")).trim().toLowerCase();
    if (name.length < 2 || !/^[a-z0-9._@+-]{3,80}$/.test(login)) throw new Error("The name or login name is not valid.");
    const isDoctor = (await prompt.question("Is this owner also the doctor who approves medical text? (yes/no): ")).trim().toLowerCase() === "yes";
    const password = await askHidden(`Password (at least ${PASSWORD_MIN} characters, not shown): `);
    if (password.length < PASSWORD_MIN || password.length > 128) throw new Error(`The password needs ${PASSWORD_MIN} to 128 characters.`);
    if (password !== (await askHidden("Password again: "))) throw new Error("The passwords are not the same.");
    await UserModel.init();
    if (await UserModel.exists({ login })) throw new Error("This login name is already used.");
    await UserModel.create({ name, login, role: "owner", isDoctor, mustChangePassword: false, passwordHash: await hashPassword(password) });
    console.log("The owner was added. Sign in at /admin.");
  } finally {
    prompt.close();
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
