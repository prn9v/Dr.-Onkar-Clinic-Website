export const ROLES = ["owner", "doctor", "reception"] as const;
export type Role = (typeof ROLES)[number];

/** The signed-in person, read from the database on every request. */
export interface Actor {
  id: string;
  name: string;
  role: Role;
  /** An owner who is also a doctor may approve medical content. */
  isDoctor: boolean;
  mustChangePassword: boolean;
}

export type Permission =
  | "bookings" // bookings, leave and enquiries
  | "draft" // write a draft that is not public
  | "publish" // publish approved content, edit the doctor's profile
  | "approve" // approve medical content
  | "manage"; // users, settings, working hours and the log

const GRANTS: Record<Role, Permission[]> = {
  owner: ["bookings", "draft", "publish", "manage"],
  doctor: ["bookings", "draft", "publish", "approve"],
  reception: ["bookings", "draft"],
};

export const can = (actor: Pick<Actor, "role" | "isDoctor">, permission: Permission) =>
  GRANTS[actor.role].includes(permission) || (permission === "approve" && actor.role === "owner" && actor.isDoctor);
