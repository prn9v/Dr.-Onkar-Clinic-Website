# Patient videos

Put `patient-1.mp4`, `patient-1.jpg`, `patient-2.mp4` and `patient-2.jpg` here. Git ignores them because the repository is public.

A video appears on the live site only when `consentOnFile` and `contentReviewed` are both `true` for it
(`src/data/clinic.ts`, or the `patientvideos` collection when a database is used). Until then it shows in `npm run dev` only.
See `docs/CONTENT_NEEDED.md` for what to check first.
