import type { Types } from "mongoose";
import { ROLES, type Role } from "@/lib/admin/roles";
import { model } from "./content";

export interface User {
  _id: Types.ObjectId;
  name: string;
  login: string;
  passwordHash: string;
  role: Role;
  isDoctor: boolean;
  active: boolean;
  mustChangePassword: boolean;
  /** Raised to end every open session of this person. */
  sessionVersion: number;
}

export const UserModel = model<User>("User", {
  name: { type: String, required: true },
  login: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, required: true },
  isDoctor: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  mustChangePassword: { type: Boolean, default: true },
  sessionVersion: { type: Number, default: 0 },
});

export interface AuditEntry {
  _id: Types.ObjectId;
  userId: string;
  userName: string;
  action: string;
  /** A booking reference, a page or a setting. Never a patient's name or mobile. */
  target?: string;
  detail?: string;
  createdAt: Date;
}

export const AuditLogModel = model<AuditEntry>("AuditLog", {
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  action: { type: String, required: true },
  target: String,
  detail: String,
}, (schema) => { schema.index({ createdAt: -1 }); });

export const PhotoModel = model<{ _id: Types.ObjectId; data: Buffer }>("Photo", { data: { type: Buffer, required: true } });
