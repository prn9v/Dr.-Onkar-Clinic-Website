import "server-only";
import sharp from "sharp";
import { doctor as seedDoctor } from "@/data/clinic";
import { PhotoModel } from "@/models/admin";
import { DoctorModel } from "@/models/content";
import { audit } from "./audit";
import { AdminError, assertCan } from "./errors";
import type { Actor } from "./roles";

export const PHOTO_MAX_BYTES = 4 * 1024 * 1024;

/** Reads the file as a picture and writes a new one, so nothing else that is hidden in the upload, such as its location, is kept. */
export async function saveDoctorPhoto(actor: Actor, file: unknown) {
  assertCan(actor, "publish");
  if (!(file instanceof Blob) || !file.size) throw new AdminError("invalid");
  if (file.size > PHOTO_MAX_BYTES) throw new AdminError("tooBig");
  let data: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format, width = 0, height = 0 } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "") || Math.min(width, height) < 400) throw new Error();
    data = await image.rotate().resize(1120, 1120, { fit: "cover", position: "attention", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new AdminError("photo");
  }
  const photo = await PhotoModel.create({ data });
  await DoctorModel.updateOne({ slug: seedDoctor.slug }, { photo: `/api/media/${photo._id.toString()}` });
  await audit(actor, "photo");
}
