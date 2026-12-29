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

export interface Faq { q: string; a: string }

export interface ConcernDetail {
  intro: string;
  signs: string[];
  options: string;
  routine: string[];
  /** When to seek urgent medical care. Every concern page must have this. */
  urgent: string[];
  faqs: Faq[];
}

/** Marathi is the source language. A missing translation falls back to it, with a notice on the page. */
export type Translated<T> = { mr: T } & Partial<Record<Locale, T>>;

export type Dosha = "vata" | "pitta" | "kapha";

export type Plant = "nirgundi" | "triphala" | "neem" | "bhringraj";

export interface Concern extends Publishable {
  name: Localized;
  /** Short list of the everyday complaints that this concern covers. */
  covers?: Localized;
  plant?: Plant;
  detail?: Translated<ConcernDetail>;
  reviewedBy?: string;
  reviewedAt?: Date;
  order: number;
}

export interface Treatment extends Publishable {
  name: Localized;
  about?: Localized;
  suits?: Localized;
  /** A treatment cannot be public without this. */
  whoShouldAvoid?: Localized;
  duration?: Localized;
  steps?: Localized;
  afterwards?: Localized;
  price?: Localized;
  relatedConcerns?: string[];
  reviewedBy?: string;
  reviewedAt?: Date;
  order: number;
}

export interface CarePackage extends Publishable {
  name: Localized;
  days: number;
  /** Samples are examples for the admin and are never public. */
  isSample: boolean;
  suits?: Localized;
  whoShouldAvoid?: Localized;
  schedule?: Localized;
  included?: Localized;
  preparation?: Localized;
  aftercare?: Localized;
  price?: Localized;
  reviewedBy?: string;
  reviewedAt?: Date;
}

export interface Post extends Publishable {
  /** The title. */
  name: Localized;
  summary?: Localized;
  body?: Localized;
  reviewedBy?: string;
  reviewedAt?: Date;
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
  /** Weekdays with video consultation, 0 is Sunday. */
  videoDays?: number[];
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

export interface BookingRules {
  slotMinutes: number;
  /** A new slot length starts on a date that has no bookings from then on. */
  nextSlotLength?: { minutes: number; from: string };
  minNoticeHours: number;
  daysAhead: number;
  /** Patients can change or cancel online until this many hours before. */
  changeCutoffHours: number;
  breaks: OpeningHours[];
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
  googleReviewsUrl?: string;
  googlePlaceId?: string;
  weeklyHours: OpeningHours[];
  booking: BookingRules;
  holidayNotice?: Localized;
  openingOffer: { enabled: boolean; startsAt?: Date; endsAt?: Date; text: Localized };
  features: { payments: boolean; video: boolean };
}
