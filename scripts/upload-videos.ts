import { existsSync, readFileSync } from "node:fs";
import mongoose from "mongoose";
import { patientVideos } from "@/data/clinic";
import { connectDb } from "@/lib/db";
import { storePatientVideo } from "@/lib/patient-files";
import { loadEnv } from "./env";

/** Copies the patient videos from this computer to the clinic's database. Nobody sees them until both checks are ticked in the admin. */
async function main() {
  loadEnv();
  await connectDb();
  for (const { slug } of patientVideos) {
    const path = `public/media/patients/${slug}`;
    if (!existsSync(`${path}.mp4`) || !existsSync(`${path}.jpg`)) { console.log(`${slug}: the .mp4 or .jpg is not in public/media/patients`); continue; }
    await storePatientVideo(slug, readFileSync(`${path}.mp4`), readFileSync(`${path}.jpg`));
    console.log(`${slug}: stored. Now open Reviews in the admin and record the consent and the check.`);
  }
  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
