"use client";

import { ArrowLeft, CalendarCheck, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { DOSHAS, scoreQuiz } from "@/lib/quiz";
import type { Dosha } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface Props {
  questions: { id: string; text: string; progress: string; answers: Record<Dosha, string> }[];
  doshas: Record<Dosha, { name: string; about: string; tips: string[] }>;
  labels: Record<"start" | "back" | "restart" | "result" | "mixed" | "tips" | "share" | "shareText" | "discuss" | "note", string>;
  /** Address of the quiz itself. The answers are never part of it. */
  url: string;
}

/** Everything happens in the browser. Nothing is sent or stored. */
export function Quiz({ questions, doshas, labels, url }: Props) {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Dosha[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  // Each step replaces the last one, so move focus to its heading for keyboard and screen-reader users.
  // Scrolling to the top of the step keeps all the answers in view on a small phone.
  useEffect(() => {
    if (!started.current) return;
    top.current?.scrollIntoView({ block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const go = (next: number) => { started.current = true; setStep(next); };
  const question = questions[step];

  if (step < 0) return <Button onClick={() => go(0)} className="min-w-40">{labels.start}</Button>;

  if (question) {
    // Turn the order round from one question to the next, so that the first answer is not always the same type.
    const order = DOSHAS.map((_, i) => DOSHAS[(i + step) % DOSHAS.length] as Dosha);
    return (
      <div ref={top} className="max-w-2xl scroll-mt-6 sm:scroll-mt-28">
        <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full bg-tulsi" style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
        </div>
        <p className="mt-3 text-small text-muted">{question.progress}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-3 outline-none">{question.text}</h2>
        <ul className="mt-6 space-y-3">
          {order.map((dosha) => (
            <li key={dosha}>
              <button
                type="button" aria-pressed={answers[step] === dosha}
                onClick={() => { setAnswers((old) => { const next = [...old]; next[step] = dosha; return next; }); go(step + 1); }}
                className={cn("min-h-16 w-full rounded-control border px-5 py-3 text-left hover:border-tulsi hover:bg-sage", answers[step] === dosha ? "border-2 border-tulsi bg-sage font-medium" : "border-muted bg-white")}
              >
                {question.answers[dosha]}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => go(step - 1)} className="mt-4 inline-flex min-h-12 items-center gap-2 text-tulsi-dark"><ArrowLeft aria-hidden className="size-5" />{labels.back}</button>
      </div>
    );
  }

  const { scores, leading } = scoreQuiz(answers);
  const type = leading.map((dosha) => doshas[dosha].name).join("-");
  const share = `https://wa.me/?text=${encodeURIComponent(`${labels.shareText.replace("{type}", type)} ${url}`)}`;
  return (
    <div ref={top} className="max-w-2xl scroll-mt-6 sm:scroll-mt-28">
      <p className="border-l-4 border-haldi bg-sage px-5 py-4 font-medium">{labels.note}</p>
      <h2 ref={heading} tabIndex={-1} className="mt-8 outline-none">{labels.result}: {type}</h2>
      {leading.length > 1 && <p className="mt-2 text-muted">{labels.mixed}</p>}
      <dl className="mt-6 space-y-4">
        {scores.map(({ dosha, percent }) => (
          <div key={dosha}>
            <div className="flex justify-between"><dt>{doshas[dosha].name}</dt><dd>{percent}%</dd></div>
            <div aria-hidden className="mt-1 h-3 overflow-hidden rounded-full bg-line"><div className="h-full bg-tulsi" style={{ width: `${percent}%` }} /></div>
          </div>
        ))}
      </dl>
      {leading.map((dosha) => <p key={dosha} className="mt-6">{doshas[dosha].about}</p>)}
      <h3 className="mt-8">{labels.tips}</h3>
      <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-tulsi">
        {leading.flatMap((dosha) => doshas[dosha].tips).map((tip) => <li key={tip}>{tip}</li>)}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button asChild><Link href="/book"><CalendarCheck aria-hidden />{labels.discuss}</Link></Button>
        <Button asChild variant="outline"><a href={share} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden />{labels.share}</a></Button>
      </div>
      <button type="button" onClick={() => { setAnswers([]); go(0); }} className="mt-4 inline-flex min-h-12 items-center text-tulsi-dark underline underline-offset-4">{labels.restart}</button>
    </div>
  );
}
