import type { Model } from "mongoose";
import { doctor, packages, patientVideos, settings, treatments } from "@/data/clinic";
import { concerns } from "@/data/concerns";
import { ConcernModel, DoctorModel, PackageModel, PatientVideoModel, SettingsModel, TreatmentModel } from "@/models/content";

/** Adds missing records only. Existing ones are left alone, so a second run cannot undo edits made in the admin. */
async function insertMissing<T extends { slug: string }>(model: Model<T>, items: T[]) {
  await model.init(); // unique indexes must exist first
  const result = await model.bulkWrite(
    items.map((item) => ({
      updateOne: { filter: { slug: item.slug } as never, update: { $setOnInsert: item } as never, upsert: true },
    })),
  );
  return result.upsertedCount;
}

export async function seedDatabase() {
  await SettingsModel.init();
  const saved = await SettingsModel.updateOne({ key: "clinic" }, { $setOnInsert: settings }, { upsert: true });
  return {
    settings: saved.upsertedCount,
    doctors: await insertMissing(DoctorModel, [doctor]),
    concerns: await insertMissing(ConcernModel, concerns),
    treatments: await insertMissing(TreatmentModel, treatments),
    packages: await insertMissing(PackageModel, packages),
    patientVideos: await insertMissing(PatientVideoModel, patientVideos),
  };
}
