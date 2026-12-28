import type { Metadata } from "next";
import { getMessages, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-parts";
import { Quiz } from "@/components/quiz";
import { doshaInfo, QUIZ_APPROVED, quizQuestions } from "@/data/quiz";
import { pageLocale } from "@/i18n/page-locale";
import { DOSHAS } from "@/lib/quiz";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import type { Dosha } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/prakriti">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("quiz");
  return pageMetadata({ locale, href: "/prakriti", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function PrakritiPage({ params }: PageProps<"/[locale]/prakriti">) {
  const locale = await pageLocale(params);
  const [t, messages] = await Promise.all([getTranslations(), getMessages()]);
  const forEachDosha = <T,>(get: (dosha: Dosha) => T) => Object.fromEntries(DOSHAS.map((d) => [d, get(d)])) as Record<Dosha, T>;
  return (
    <>
      <PageHeader title={t("quiz.title")} lead={t("quiz.lead")} crumbs={[{ href: "/prakriti", label: t("quiz.title") }]}>
        <p className="mt-4 font-medium">{t("prakriti.note")}</p>
        {!QUIZ_APPROVED && <p className="mt-1 text-small text-muted">{t("quiz.awaiting")}</p>}
      </PageHeader>
      <div className="container-page min-h-[32rem] pb-20 lg:pb-28">
        <Quiz
          url={absoluteUrl(locale, "/prakriti")}
          // shareText is passed with its {type} placeholder, which the browser fills in.
          labels={{ ...messages.quiz, note: t("prakriti.note") }}
          questions={quizQuestions.map((q, i) => ({
            id: q.id, text: q.text[locale], progress: t("quiz.progress", { number: i + 1, total: quizQuestions.length }),
            answers: forEachDosha((d) => q.answers[d][locale]),
          }))}
          doshas={forEachDosha((d) => ({ name: doshaInfo[d].name[locale], about: doshaInfo[d].about[locale], tips: doshaInfo[d].tips.map((tip) => tip[locale]) }))}
        />
      </div>
    </>
  );
}
