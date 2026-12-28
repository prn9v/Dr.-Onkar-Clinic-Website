import "server-only";
import { z } from "zod";
import { AuditLogModel, UserModel, type AuditEntry, type User } from "@/models/admin";
import { audit } from "./audit";
import { AdminError, assertCan } from "./errors";
import { checkPassword, hashPassword, PASSWORD_MIN } from "./password";
import { ROLES, type Actor } from "./roles";

const id = z.string().regex(/^[a-f0-9]{24}$/);
const password = z.string().min(PASSWORD_MIN).max(128);
export const loginName = z.string().trim().toLowerCase().regex(/^[a-z0-9._@+-]{3,80}$/);
const userInput = z.object({ name: z.string().trim().min(2).max(80), login: loginName, role: z.enum(ROLES), password });

export function listUsers(actor: Actor) {
  assertCan(actor, "manage");
  return UserModel.find().sort({ active: -1, name: 1 }).lean<User[]>();
}

export function listLog(actor: Actor, page = 0) {
  assertCan(actor, "manage");
  return AuditLogModel.find().sort({ createdAt: -1 }).skip(page * 50).limit(51).lean<AuditEntry[]>();
}

/** The owner sets a first password, and the person has to replace it when they sign in. */
export async function addUser(actor: Actor, data: FormData) {
  assertCan(actor, "manage");
  const { password: first, ...input } = userInput.parse(Object.fromEntries(data));
  await UserModel.init();
  try {
    await UserModel.create({ ...input, isDoctor: data.get("isDoctor") === "on", passwordHash: await hashPassword(first) });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AdminError("exists");
    throw error;
  }
  await audit(actor, "addUser", input.name, input.role);
}

export async function updateUser(actor: Actor, userId: unknown, data: FormData) {
  assertCan(actor, "manage");
  const target = await UserModel.findById(id.parse(userId)).lean<User>();
  if (!target) throw new AdminError("notFound");
  const role = z.enum(ROLES).parse(data.get("role"));
  const active = data.get("active") === "on";
  const losesOwner = target.role === "owner" && target.active && (role !== "owner" || !active);
  if (losesOwner && !(await UserModel.exists({ role: "owner", active: true, _id: { $ne: target._id } }))) throw new AdminError("lastOwner");
  await UserModel.updateOne({ _id: target._id }, { $set: { role, active, isDoctor: data.get("isDoctor") === "on" }, ...(!active && { $inc: { sessionVersion: 1 } }) });
  await audit(actor, "updateUser", target.name, `${role}${active ? "" : ", off"}`);
}

/** Signs the person out everywhere. They choose their own password at the next sign-in. */
export async function resetPassword(actor: Actor, userId: unknown, data: FormData) {
  assertCan(actor, "manage");
  const passwordHash = await hashPassword(password.parse(data.get("password")));
  const target = await UserModel.findByIdAndUpdate(id.parse(userId), { $set: { passwordHash, mustChangePassword: true }, $inc: { sessionVersion: 1 } }).lean<User>();
  if (!target) throw new AdminError("notFound");
  await audit(actor, "resetPassword", target.name);
}

export async function changeOwnPassword(actor: Actor, data: FormData) {
  const next = password.parse(data.get("password"));
  if (next !== data.get("repeat")) throw new AdminError("repeat");
  const user = await UserModel.findById(actor.id).select("+passwordHash").lean<User>();
  const current = data.get("current");
  if (typeof current !== "string" || !(await checkPassword(current, user?.passwordHash))) throw new AdminError("wrongPassword");
  if (current === next) throw new AdminError("samePassword");
  await UserModel.updateOne({ _id: actor.id }, { $set: { passwordHash: await hashPassword(next), mustChangePassword: false }, $inc: { sessionVersion: 1 } });
  await audit(actor, "ownPassword");
}
