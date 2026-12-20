import type { Grade, GradeTask } from "./grade.ts";

const clean = (v: string) => v.replace(/[\s°]/g, "").replace(/[−–]/g, "-").replace(",", ".");
const value = (v: string) => {
  const m = clean(v).match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/);
  return m ? Number(m[1]) / Number(m[2] ?? 1) : NaN;
};
export const same = (a: string, b: string) => clean(a) === clean(b) || Math.abs(value(a) - value(b)) < 1e-9;

/** Boxes with one exact value each are checked by code. There is one step for each box. */
export function gradeBlanks(task: GradeTask, right: string[], given: string[]): Grade {
  const steps = task.steps.map((s, i) => {
    const ok = same(given[i] ?? "", right[i]);
    return { points: ok ? s.points : 0, max: s.points, text: s.text, why: ok ? "Corect." : given[i]?.trim() ? "Răspuns greșit." : "Fără răspuns." };
  });
  return { points: steps.reduce((n, s) => n + s.points, 0), steps };
}

export const gradeEmpty = (task: GradeTask): Grade => ({
  points: 0,
  steps: task.steps.map((s) => ({ points: 0, max: s.points, text: s.text, why: "Fără rezolvare." })),
});
