import type { Role } from "@/lib/admin/roles";

/** Only for "npm run demo" and the browser tests, whose database is thrown away. They never reach a real one. */
export const DEMO_PASSWORD = "demo-password";

const user = (login: string, name: string, role: Role, mustChangePassword = false) => ({ login, name, role, mustChangePassword });

export const demoUsers = [
  user("owner", "Demo Owner", "owner"),
  user("doctor", "Demo Doctor", "doctor"),
  user("reception", "Demo Reception", "reception"),
  user("newcomer", "Demo Newcomer", "reception", true),
];
