import type { Doctor, Settings } from "@/lib/types";

/** India's telemedicine guidelines expect patients to see the degree and registration number first, so video needs both. */
export const hasCredentials = (doctor: Pick<Doctor, "qualifications" | "registrationNo">) => Boolean(doctor.qualifications && doctor.registrationNo);

/** The weekdays on which patients can book a video consultation. None while the switch is off. */
export const videoDaysOf = (settings: Settings, doctor: Doctor) => (settings.features.video && hasCredentials(doctor) ? (doctor.videoDays ?? []) : []);

export const isVideoOffered = (settings: Settings, doctor: Doctor) => videoDaysOf(settings, doctor).length > 0;
