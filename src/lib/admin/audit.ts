import "server-only";
import { AuditLogModel } from "@/models/admin";
import type { AuditAction } from "@/messages/admin";
import type { Actor } from "./roles";

export const audit = (actor: Pick<Actor, "id" | "name">, action: AuditAction, target?: string, detail?: string) =>
  AuditLogModel.create({ userId: actor.id, userName: actor.name, action, target, detail });
