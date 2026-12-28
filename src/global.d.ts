import type { routing } from "@/i18n/routing";
import type messages from "@/messages/mr.json";

// Makes a missing translation key or an unknown locale a type error.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
