import "server-only";
import { getServerSession, type NextAuthOptions, type Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectDb } from "@/lib/db";
import { allowAttempt } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/site";
import { MINUTE } from "@/lib/time";
import { UserModel, type User } from "@/models/admin";
import { audit } from "./audit";
import { checkPassword } from "./password";
import type { Actor } from "./roles";

process.env.NEXTAUTH_URL ??= SITE_URL;

export const isAdminReady = () => Boolean(process.env.MONGODB_URI && process.env.APP_SECRET);

/** Returns the user when the login is right. Every attempt counts, by login and by IP address. */
export async function signInUser(login: unknown, password: unknown, ip: string) {
  if (!isAdminReady() || typeof login !== "string" || typeof password !== "string" || password.length > 200 || login.length > 100) return null;
  const name = login.trim().toLowerCase();
  const allowed = await Promise.all([allowAttempt("login-ip", ip, 30, 15 * MINUTE), allowAttempt("login-user", name, 10, 15 * MINUTE)]);
  if (allowed.includes(false)) throw new Error("rate");
  await connectDb();
  const user = await UserModel.findOne({ login: name, active: true }).select("+passwordHash").lean<User>();
  if (!(await checkPassword(password, user?.passwordHash)) || !user) return null;
  const id = user._id.toString();
  await audit({ id, name: user.name }, "login");
  return { id, version: user.sessionVersion };
}

type StaffSession = Session & { staff?: { id: string; version: number } };

export const authOptions: NextAuthOptions = {
  secret: process.env.APP_SECRET,
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  pages: { signIn: "/admin/login" },
  providers: [
    CredentialsProvider({
      credentials: { login: {}, password: {} },
      authorize: (credentials, request) => {
        const headers = (request.headers ?? {}) as Record<string, string | undefined>;
        return signInUser(credentials?.login, credentials?.password, headers["x-real-ip"] ?? headers["x-forwarded-for"]?.split(",")[0]?.trim() ?? "unknown");
      },
    }),
  ],
  callbacks: {
    jwt: ({ token, user }) => (user ? { sub: user.id, version: (user as unknown as { version: number }).version } : token),
    session: ({ session, token }): StaffSession => ({ expires: session.expires, staff: { id: token.sub ?? "", version: Number(token.version) } }),
  },
};

/** The cookie only says who it is. Role and access come from the database each time, so a change applies at once. */
export async function getActor(): Promise<Actor | null> {
  if (!isAdminReady()) return null;
  const staff = ((await getServerSession(authOptions)) as StaffSession | null)?.staff;
  if (!staff || !/^[a-f0-9]{24}$/.test(staff.id)) return null;
  await connectDb();
  const user = await UserModel.findOne({ _id: staff.id, active: true, sessionVersion: staff.version }).lean<User>();
  return user && { id: staff.id, name: user.name, role: user.role, isDoctor: user.isDoctor, mustChangePassword: user.mustChangePassword };
}
