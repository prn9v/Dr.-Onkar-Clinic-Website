import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import * as seed from "@/data/clinic";
import { concerns as seedConcerns } from "@/data/concerns";
import { ConcernModel, DoctorModel, PackageModel, PatientVideoModel, PostModel, SettingsModel, TreatmentModel } from "@/models/content";
import { connectDb } from "./db";
import { isStored } from "./patient-files";
import { isPackagePublic, isPostPublic, isPreviewable, isPublic, isTreatmentPublic, isVideoCleared, PUBLIC_FILTER } from "./publishing";
import type { CarePackage, Concern, Doctor, PatientVideo, Post, Publishable, Settings, Treatment } from "./types";

/**
 * Every public page reads content through this file, which returns only cleared records.
 * Without MONGODB_URI it reads the seed data, so the site runs with no database.
 */
const hasDb = () => Boolean(process.env.MONGODB_URI);

export const getConcerns = cache(async (): Promise<Concern[]> => {
  if (!hasDb()) return seedConcerns.filter(isPublic).sort((a, b) => a.order - b.order);
  await connectDb();
  return ConcernModel.find(PUBLIC_FILTER).select("-draft").sort({ order: 1 }).lean<Concern[]>();
});

export const getTreatments = cache(async (): Promise<Treatment[]> => {
  if (!hasDb()) return seed.treatments.filter(isTreatmentPublic);
  await connectDb();
  return (await TreatmentModel.find(PUBLIC_FILTER).select("-draft").sort({ order: 1 }).lean<Treatment[]>()).filter(isTreatmentPublic);
});

export const getPackages = cache(async (): Promise<CarePackage[]> => {
  if (!hasDb()) return seed.packages.filter(isPackagePublic);
  await connectDb();
  return (await PackageModel.find(PUBLIC_FILTER).select("-draft").sort({ days: 1 }).lean<CarePackage[]>()).filter(isPackagePublic);
});

/** Newest first. Posts are written in the admin, so there are none without a database. */
export const getPosts = cache(async (): Promise<Post[]> => {
  if (!hasDb()) return [];
  await connectDb();
  return (await PostModel.find(PUBLIC_FILTER).select("-draft").sort({ reviewedAt: -1 }).lean<Post[]>()).filter(isPostPublic);
});

/**
 * For the treatment and package pages only: public records, plus unconfirmed drafts in local development.
 * The pages label a draft. The home page, the sitemap and the forms must use the functions above.
 */
export const getTreatmentsWithPreview = cache(async () => withPreview(await getTreatments(), seed.treatments));
export const getPackagesWithPreview = cache(async () => withPreview(await getPackages(), seed.packages));

function withPreview<T extends Publishable>(cleared: T[], drafts: T[]) {
  const known = new Set(cleared.map((item) => item.slug));
  return [
    ...cleared.map((item) => ({ ...item, preview: false })),
    ...drafts.filter((item) => isPreviewable(item) && !known.has(item.slug)).map((item) => ({ ...item, preview: true })),
  ];
}

export const getDoctor = cache(async (): Promise<Doctor> => {
  if (!hasDb()) return seed.doctor;
  await connectDb();
  return (await DoctorModel.findOne({ slug: seed.doctor.slug }).lean<Doctor>()) ?? seed.doctor;
});

export const getSettings = cache(async (): Promise<Settings> => {
  if (!hasDb()) return seed.settings;
  await connectDb();
  const saved = await SettingsModel.findOne({ key: "clinic" }).lean<Settings>();
  // Settings saved before booking existed have no rules yet.
  return saved ? { ...saved, booking: { ...seed.settings.booking, ...saved.booking } } : seed.settings;
});

/** A video without its file is left out. Uncleared videos are returned in local development only, where the page labels them as a preview. */
export const getPatientVideos = cache(async (): Promise<(PatientVideo & { cleared: boolean })[]> => {
  let videos = seed.patientVideos;
  if (hasDb()) {
    await connectDb();
    videos = await PatientVideoModel.find().sort({ slug: 1 }).lean<PatientVideo[]>();
  }
  const isDev = process.env.NODE_ENV === "development";
  return videos
    .map((video) => ({ ...video, cleared: isVideoCleared(video) }))
    .filter((v) => (v.cleared || isDev) && (isStored(v) || existsSync(join(process.cwd(), "public", v.src))));
});
