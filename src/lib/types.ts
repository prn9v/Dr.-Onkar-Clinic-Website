import type { Locale } from "@/i18n/routing";

export type Localized = Record<Locale, string>;
export type PublishStatus = "draft" | "published";
/** publish: cleared for public pages. hold: needs written approval from the doctor and a lawyer. confirm: fact not verified. */
export type LegalStatus = "publish" | "hold" | "confirm";

export interface Publishable {
  slug: string;
  status: PublishStatus;
  legalStatus: LegalStatus;
}

export type Plant = "nirgundi" | "triphala" | "neem" | "bhringraj";

export interface Concern extends Publishable {
  name: Localized;
  /** Short list of the everyday complaints that this concern covers. */
  covers?: Localized;
  plant?: Plant;
  order: number;
}

export interface Treatment extends Publishable {
  name: Localized;
  whoShouldAvoid?: Localized;
  reviewedBy?: string;
  reviewedAt?: Date;
  order: number;
}

export interface CarePackage extends Publishable {
  name: Localized;
  days: number;
  isSample: boolean;
}

export interface Doctor {
  slug: string;
  name: Localized;
  title: Localized;
  photo?: string;
  /** Unconfirmed fields stay undefined and their rows are not shown. */
  qualifications?: string;
  council?: string;
  registrationNo?: string;
  experienceText?: Localized;
  languages?: string[];
  fee?: number;
}

export interface PatientVideo {
  slug: string;
  src: string;
  poster: string;
  /** Written consent from every patient who appears in the video. */
  consentOnFile: boolean;
  /** Someone has checked that nothing said is a promise of a cure or about a held condition. */
  contentReviewed: boolean;
}

export interface OpeningHours {
  /** 0 is Sunday. */
  day: number;
  open: string;
  close: string;
}

export interface Settings {
  phoneE164: string;
  phoneDisplay: string;
  whatsappUrl: string;
  email: string;
  instagramClinic: string;
  instagramDoctor: string;
  address: Localized;
  mapQuery: string;
  weeklyHours: OpeningHours[];
  holidayNotice?: Localized;
  openingOffer: { enabled: boolean; startsAt?: Date; endsAt?: Date; text: Localized };
  features: { payments: boolean; video: boolean };
}
