import { hash, verify } from "@node-rs/argon2";

// Argon2id is this library's default. The cost follows OWASP's first recommendation.
const COST = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };

export const PASSWORD_MIN = 10;
export const hashPassword = (password: string) => hash(password, COST);

let decoy: Promise<string> | undefined;

/** Takes the same time for an unknown login, so the answer does not reveal which logins exist. */
export async function checkPassword(password: string, stored?: string) {
  const correct = await verify(stored ?? (await (decoy ??= hashPassword("no such user"))), password);
  return Boolean(stored) && correct;
}
