import type { Locale } from "@/i18n/routing";
import type { Translated } from "./types";

/** Text in the visitor's language, or in Marathi when there is no translation. */
export const text = (value: Translated<string> | undefined, locale: Locale) => value?.[locale] || value?.mr;

export const isTranslated = <T>(value: Translated<T> | undefined, locale: Locale) => Boolean(value?.[locale]);
