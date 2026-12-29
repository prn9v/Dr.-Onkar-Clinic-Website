import { getActor } from "@/lib/admin/auth";
import { can } from "@/lib/admin/roles";
import { connectDb } from "@/lib/db";
import { patientFileResponse } from "@/lib/patient-files";
import { isVideoCleared } from "@/lib/publishing";
import type { PatientVideo } from "@/lib/types";
import { PatientVideoModel } from "@/models/content";

/** Until consent and content are recorded, only the people who record them can open the video. */
export async function GET(request: Request, { params }: RouteContext<"/api/media/patients/[file]">) {
  const { file } = await params;
  const slug = /^([a-z0-9-]{1,80})\.(mp4|jpg)$/.exec(file)?.[1];
  if (!slug || !process.env.MONGODB_URI) return new Response("Not found", { status: 404 });
  await connectDb();
  const video = await PatientVideoModel.findOne({ slug }).lean<PatientVideo>();
  if (!video) return new Response("Not found", { status: 404 });
  if (!isVideoCleared(video) && process.env.NODE_ENV !== "development") {
    const actor = await getActor();
    if (!actor || !can(actor, "publish")) return new Response("Not found", { status: 404 });
  }
  return patientFileResponse(file, request.headers.get("range"));
}
