import { revalidatePath } from "next/cache";
import { getActor } from "@/lib/admin/auth";
import { AdminError, assertCan } from "@/lib/admin/errors";
import { PHOTO_MAX_BYTES, saveDoctorPhoto } from "@/lib/admin/photo";

const refuse = (error: string, status: number) => Response.json({ ok: false, error }, { status });

/** A route instead of a server action, because actions accept only small requests. */
export async function POST(request: Request) {
  // The session cookie is not sent with other sites' forms, and this refuses their scripts as well.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return refuse("forbidden", 403);
  try {
    const actor = await getActor();
    if (!actor) return refuse("signedOut", 401);
    if (actor.mustChangePassword) return refuse("password", 403);
    assertCan(actor, "publish"); // before reading the upload
    if (Number(request.headers.get("content-length") ?? Infinity) > PHOTO_MAX_BYTES + 10_000) return refuse("tooBig", 413);
    await saveDoctorPhoto(actor, (await request.formData()).get("photo"));
    revalidatePath("/[locale]", "layout");
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof AdminError) return refuse(error.code, error.code === "forbidden" ? 403 : 400);
    console.error("Photo upload failed:", error instanceof Error ? error.name : "unknown error");
    return refuse("unavailable", 500);
  }
}
