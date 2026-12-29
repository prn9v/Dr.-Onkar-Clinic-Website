import mongoose from "mongoose";
import { QUIZ_APPROVED } from "@/data/quiz";
import { connectDb } from "@/lib/db";
import { launchProblems } from "@/lib/launch";
import { UserModel } from "@/models/admin";
import { ConcernModel, DoctorModel, PatientVideoModel, SettingsModel, TreatmentModel } from "@/models/content";
import { loadEnv } from "./env";

/** Reads only. Checks the values in a file, .env.local unless another one is named, and the database they point to. */
async function main() {
  loadEnv();
  await connectDb();
  const [settings, doctor, concerns, treatments, videos, owners, doctors] = await Promise.all([
    SettingsModel.findOne().lean(), DoctorModel.findOne().lean(), ConcernModel.find().lean(), TreatmentModel.find().lean(), PatientVideoModel.find().lean(),
    UserModel.countDocuments({ role: "owner", active: true }), UserModel.countDocuments({ isDoctor: true, active: true }),
  ]);
  const { must, should } = launchProblems(process.env, { settings, doctor, concerns, treatments, videos, owners, doctors, quizApproved: QUIZ_APPROVED });
  console.log(must.length ? `Fix before launch:\n${must.map((line) => `  x ${line}`).join("\n")}` : "Nothing stops the launch.");
  console.log(`\nStill open:\n${should.map((line) => `  - ${line}`).join("\n")}`);
  await mongoose.disconnect();
  process.exitCode = must.length ? 1 : 0;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
