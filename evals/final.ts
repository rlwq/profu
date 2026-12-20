// npm run eval:final: checks the comparison of final answers.
import assert from "node:assert/strict";
import { MATH } from "../data/math.ts";
import { checkFinal } from "../lib/final.ts";
import { SOLUTIONS } from "./solutions.ts";

for (const e of MATH) for (const t of e.tasks) if (!t.blanks) assert.equal(checkFinal(t.answer, `Răspuns: ${t.answer}`), "right", `${e.year} #${t.number}: ${t.answer}`);

const cases: [right: string, given: string, want: "right" | "wrong" | undefined][] = [
  ["175 lei", "Răspuns: 375 de lei", "wrong"], ["175 lei", "375 - 200 = 175\nRăspuns: cu 175 lei", "right"], ["175 lei", "x = 375", undefined],
  [String.raw`$9\sqrt{3}$ cm$^2$`, "Răspuns: 9√3 cm^2", "right"], [String.raw`$9\sqrt{3}$ cm$^2$`, "Răspuns: 9 radical din 3 cm2", "right"],
  [String.raw`$9\sqrt{3}$ cm$^2$`, "Răspuns: 15,59 cm²", "right"], [String.raw`$9\sqrt{3}$ cm$^2$`, "Răspuns: 18√3", "wrong"],
  [String.raw`$S = \left\{-\dfrac{4}{3};\ 1\right\}$`, "Răspuns: x1 = 1, x2 = -4/3", "right"], [String.raw`$S = \left\{-\dfrac{4}{3};\ 1\right\}$`, "Răspuns: -1; 4/3", "wrong"],
  ["8 kg de grâu și 12 kg de ovăz", "Răspuns: 12 kg de grâu și 8 kg de ovăz", undefined], ["8 kg de grâu și 12 kg de ovăz", "Răspuns: 8 și 12", "right"],
  [String.raw`$x \in (1;\ 4]$`, "Răspuns: (1; 4]", "right"], [String.raw`$x \in (1;\ 4]$`, "Răspuns: [1; 4]", undefined], [String.raw`$x \in (1;\ 4]$`, "Răspuns: 1 < x <= 4", undefined],
  ["Da, untul încape", "Răspuns: nu încape", "wrong"], ["Da, apa încape", "Răspuns: da, apa încape", "right"], ["$-1$", "Răspuns: 1", "wrong"], ["$-6$", "Răspuns: -6", "right"], ["$-6$", "Răspuns -6", "right"], ["$6$", "Răspuns - 6", "right"], ["$6$", "Răspuns: -6", "wrong"], ["$S = \\left\\{-\\dfrac{4}{3};\\ 1\\right\\}$", "Răspuns: -4/3; 1", "right"], ["Funcția este strict descrescătoare", "Răspuns: f este crescătoare", "wrong"], ["Funcția este strict descrescătoare", "Răspuns: descrescătoare", "right"], ["$10\\%$", "Răspuns: 10 %", "right"],
];
for (const [right, given, want] of cases) assert.equal(checkFinal(right, given), want, `${right} <- ${given}`);

// It must never call a right solution wrong.
const tasks = MATH.find((e) => e.year === 2026)!.tasks;
for (const s of SOLUTIONS.filter((s) => !s.subject)) {
  const { answer, steps } = tasks[s.task - 1], verdict = checkFinal(answer, s.solution);
  if (s.steps.every((p, i) => p === steps[i].points)) assert.notEqual(verdict, "wrong", s.name);
  console.log(`#${s.task} ${s.name}: ${verdict ?? "not sure"}`);
}
console.log("final answers: ok");
