import type { Dosha } from "./types";

export const DOSHAS: readonly Dosha[] = ["vata", "pitta", "kapha"];

/** Types this close to the highest score count as mixed. */
const MIXED_WITHIN = 10;

export function scoreQuiz(answers: readonly Dosha[]) {
  const scores = DOSHAS.map((dosha) => ({
    dosha,
    percent: answers.length ? Math.round((answers.filter((a) => a === dosha).length / answers.length) * 100) : 0,
  })).sort((a, b) => b.percent - a.percent);
  const top = scores[0]?.percent ?? 0;
  return { scores, leading: scores.filter((s) => top - s.percent <= MIXED_WITHIN).map((s) => s.dosha) };
}
