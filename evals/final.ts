// npm run eval:final: checks the comparison of final answers.
import assert from "node:assert/strict";
import { MATH } from "../data/math.ts";
import { checkFinal } from "../lib/final.ts";
import { SOLUTIONS } from "./solutions.ts";

for (const e of MATH) for (const t of e.tasks) if (!t.blanks) assert.equal(checkFinal(t.answer, `Ответ: ${t.answer}`), "right", `${e.year} №${t.number}: ${t.answer}`);

const cases: [right: string, given: string, want: "right" | "wrong" | undefined][] = [
  ["175 лей", "Ответ: 375 леев", "wrong"], ["175 лей", "375 - 200 = 175\nОтвет: на 175 леев", "right"], ["175 лей", "x = 375", undefined],
  [String.raw`$9\sqrt{3}$ см$^2$`, "Ответ: 9√3 см^2", "right"], [String.raw`$9\sqrt{3}$ см$^2$`, "Ответ: 9 корней из 3 см2", "right"],
  [String.raw`$9\sqrt{3}$ см$^2$`, "Ответ: 15,59 см²", "right"], [String.raw`$9\sqrt{3}$ см$^2$`, "Ответ: 18√3", "wrong"],
  [String.raw`$S = \left\{-\dfrac{4}{3};\ 1\right\}$`, "Ответ: x1 = 1, x2 = -4/3", "right"], [String.raw`$S = \left\{-\dfrac{4}{3};\ 1\right\}$`, "Ответ: -1; 4/3", "wrong"],
  ["8 кг пшеницы и 12 кг овса", "Ответ: 12 кг пшеницы и 8 кг овса", undefined], ["8 кг пшеницы и 12 кг овса", "Ответ: 8 и 12", "right"],
  [String.raw`$x \in (1;\ 4]$`, "Ответ: (1; 4]", "right"], [String.raw`$x \in (1;\ 4]$`, "Ответ: [1; 4]", undefined], [String.raw`$x \in (1;\ 4]$`, "Ответ: 1 < x <= 4", undefined],
  ["Поместится", "Ответ: не поместится", "wrong"], ["Да", "Ответ: да, вода поместится", "right"], ["$-1$", "Ответ: 1", "wrong"], ["$10\\%$", "Ответ: 10 %", "right"],
];
for (const [right, given, want] of cases) assert.equal(checkFinal(right, given), want, `${right} <- ${given}`);

// It must never call a right solution wrong.
const tasks = MATH.find((e) => e.year === 2026)!.tasks;
for (const s of SOLUTIONS.filter((s) => !s.subject)) {
  const { answer, steps } = tasks[s.task - 1], verdict = checkFinal(answer, s.solution);
  if (s.steps.every((p, i) => p === steps[i].points)) assert.notEqual(verdict, "wrong", s.name);
  console.log(`№${s.task} ${s.name}: ${verdict ?? "not sure"}`);
}
console.log("final answers: ok");
