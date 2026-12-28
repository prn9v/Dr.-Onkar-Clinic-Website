import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="container-page section-space min-h-[60vh]">
      <h1>{t("title")}</h1>
      <p className="mt-5">{t("text")}</p>
      <Button asChild className="mt-8"><Link href="/">{t("home")}</Link></Button>
    </section>
  );
}
