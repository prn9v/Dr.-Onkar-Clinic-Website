import { describe, expect, it } from "vitest";
import { quizQuestions } from "@/data/quiz";
import { scoreQuiz } from "@/lib/quiz";
import type { Dosha } from "@/lib/types";

const answers = (vata: number, pitta: number, kapha: number): Dosha[] =>
  [...Array(vata).fill("vata"), ...Array(pitta).fill("pitta"), ...Array(kapha).fill("kapha")];

describe("prakriti quiz", () => {
  it("has ten questions", () => expect(quizQuestions).toHaveLength(10));

  it.each([
    [7, 2, 1, ["vata"]],
    [2, 6, 2, ["pitta"]],
    [5, 4, 1, ["vata", "pitta"]], // 10 points apart is still mixed
    [1, 5, 3, ["pitta"]],
    [4, 3, 3, ["vata", "pitta", "kapha"]],
  ])("vata %i, pitta %i, kapha %i", (v, p, k, leading) => expect(scoreQuiz(answers(v, p, k)).leading).toEqual(leading));

  it("shows percentages in order", () => {
    expect(scoreQuiz(answers(1, 2, 7)).scores).toEqual([{ dosha: "kapha", percent: 70 }, { dosha: "pitta", percent: 20 }, { dosha: "vata", percent: 10 }]);
  });
});
