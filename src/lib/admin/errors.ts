import type { AdminErrorCode } from "@/messages/admin";
import { can, type Actor, type Permission } from "./roles";

/** An expected problem that the page can explain. "items" are shown as a list. */
export class AdminError extends Error {
  constructor(public code: AdminErrorCode, public items: string[] = []) {
    super(code);
  }
}

/** Every service function calls this first, so a role check cannot be skipped by calling an action directly. */
export function assertCan(actor: Actor, permission: Permission) {
  if (!can(actor, permission)) throw new AdminError("forbidden");
}
