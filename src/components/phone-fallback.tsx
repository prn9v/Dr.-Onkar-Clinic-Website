import { MessageCircle, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getSettings } from "@/lib/content";
import { Button } from "./ui/button";

/** Used whenever something cannot be done online: the clinic can always be reached. */
export async function PhoneFallback({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  const [t, settings] = await Promise.all([getTranslations("actions"), getSettings()]);
  return (
    <section className="container-page section-space min-h-[60vh]">
      <h1>{title}</h1>
      <p className="mt-5">{text}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild><a href={`tel:${settings.phoneE164}`}><Phone aria-hidden />{settings.phoneDisplay}</a></Button>
        <Button asChild variant="outline"><a href={settings.whatsappUrl}><MessageCircle aria-hidden />{t("whatsapp")}</a></Button>
      </div>
      {children}
    </section>
  );
}
