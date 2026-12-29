/** The host must set these headers itself, as Vercel does. See README. */
export const ipOf = (list: Headers) => list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
