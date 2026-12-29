import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { contentSecurityPolicy } from "./lib/csp";

const localized = createMiddleware(routing);
const PRIVATE = /^\/(?:admin|(?:mr|hi|en)\/(?:book|booking))(?:\/|$)/;

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const policy = contentSecurityPolicy(PRIVATE.test(pathname) ? Buffer.from(crypto.randomUUID()).toString("base64") : undefined);
  // Next.js reads the nonce from the request and puts it on its own scripts.
  request.headers.set("content-security-policy", policy);
  const response = /^\/admin(?:\/|$)/.test(pathname) ? NextResponse.next({ request: { headers: request.headers } }) : localized(request);
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = { matcher: "/((?!api|_next|_vercel|.*\\..*).*)" };
