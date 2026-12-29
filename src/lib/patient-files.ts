import type { PatientVideo } from "./types";
import { PatientFileModel, PatientVideoModel } from "@/models/content";

/** MongoDB keeps at most 16 MB in one record, so a video is stored in parts. */
const PART = 1024 * 1024;
const ADDRESS = "/api/media/patients/";

export const isStored = (video: Pick<PatientVideo, "src">) => video.src.startsWith(ADDRESS);

/** Stores a video and its first picture in the database, because the public repository must not contain them. */
export async function storePatientVideo(slug: string, video: Buffer, poster: Buffer) {
  for (const [file, data] of [[`${slug}.mp4`, video], [`${slug}.jpg`, poster]] as const) {
    await PatientFileModel.deleteMany({ file });
    for (let start = 0; start < data.length; start += PART) await PatientFileModel.create({ file, start, size: data.length, data: data.subarray(start, start + PART) });
  }
  // A new file needs a new check.
  await PatientVideoModel.updateOne({ slug }, { src: `${ADDRESS}${slug}.mp4`, poster: `${ADDRESS}${slug}.jpg`, consentOnFile: false, contentReviewed: false }, { upsert: true });
}

/** Answers like a file server. Phones ask for a video in ranges, and iPhones play nothing without them. */
export async function patientFileResponse(file: string, range: string | null) {
  const size = (await PatientFileModel.findOne({ file }).select("size").lean())?.size;
  if (!size) return new Response("Not found", { status: 404 });
  const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? "");
  const [, from = "", to = ""] = match ?? [];
  const isRange = Boolean(from || to);
  const start = from ? Number(from) : to ? Math.max(0, size - Number(to)) : 0;
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });

  let next = start;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const part = await PatientFileModel.findOne({ file, start: Math.floor(next / PART) * PART });
      if (!part) return controller.error(new Error("A part of the file is missing"));
      const piece = part.data.subarray(next - part.start, end + 1 - part.start);
      controller.enqueue(new Uint8Array(piece));
      next += piece.length;
      if (next > end) controller.close();
    },
  });
  return new Response(body, {
    status: isRange ? 206 : 200,
    headers: {
      "Content-Type": file.endsWith(".mp4") ? "video/mp4" : "image/jpeg", "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes",
      ...(isRange && { "Content-Range": `bytes ${start}-${end}/${size}` }),
      // Short, so that a video soon disappears after somebody takes back their consent.
      "Cache-Control": "private, max-age=300",
    },
  });
}
