import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import * as seed from "@/data/clinic";
import { concerns as seedConcerns } from "@/data/concerns";
import { ConcernModel, DoctorModel, PatientVideoModel, SettingsModel, TreatmentModel } from "@/models/content";
import { connectDb } from "./db";
import { isPublic, isVideoCleared, PUBLIC_FILTER } from "./publishing";
import type { Concern, Doctor, PatientVideo, Settings, Treatment } from "./types";

/**
 * Every public page reads content through this file, which returns only cleared records.
 * Without MONGODB_URI it reads the seed data, so the site runs with no database.
 */
const hasDb = () => Boolean(process.env.MONGODB_URI);

export const getConcerns = cache(async (): Promise<Concern[]> => {
  if (!hasDb()) return seedConcerns.filter(isPublic).sort((a, b) => a.order - b.order);
  await connectDb();
  return ConcernModel.find(PUBLIC_FILTER).sort({ order: 1 }).lean<Concern[]>();
});

export const getTreatments = cache(async (): Promise<Treatment[]> => {
  if (!hasDb()) return seed.treatments.filter(isPublic);
  await connectDb();
  return TreatmentModel.find(PUBLIC_FILTER).sort({ order: 1 }).lean<Treatment[]>();
});

export const getDoctor = cache(async (): Promise<Doctor> => {
  if (!hasDb()) return seed.doctor;
  await connectDb();
  return (await DoctorModel.findOne({ slug: seed.doctor.slug }).lean<Doctor>()) ?? seed.doctor;
});

export const getSettings = cache(async (): Promise<Settings> => {
  if (!hasDb()) return seed.settings;
  await connectDb();
  return (await SettingsModel.findOne({ key: "clinic" }).lean<Settings>()) ?? seed.settings;
});

/** Uncleared videos are returned in local development only, where the page labels them as a preview. */
export const getPatientVideos = cache(async (): Promise<(PatientVideo & { cleared: boolean })[]> => {
  let videos = seed.patientVideos;
  if (hasDb()) {
    await connectDb();
    videos = await PatientVideoModel.find().sort({ slug: 1 }).lean<PatientVideo[]>();
  }
  const isDev = process.env.NODE_ENV === "development";
  return videos
    .map((video) => ({ ...video, cleared: isVideoCleared(video) }))
    .filter((v) => v.cleared || (isDev && existsSync(join(process.cwd(), "public", v.src))));
});
