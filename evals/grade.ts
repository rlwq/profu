// npm run eval:grade -- model-a model-b
// Compares the model's points with ours, step by step. Full answers go to evals/out.
import { mkdirSync, writeFileSync } from "node:fs";
import { MATH } from "../data/math.ts";
import { gradeByModel } from "../lib/grade.ts";
import { SOLUTIONS } from "./solutions.ts";

const models = process.argv.slice(2).length ? process.argv.slice(2) : [process.env.MODEL_NAME!];
const tasks = MATH.find((e) => e.year === 2026)!.tasks;
for (const s of SOLUTIONS) if (s.steps.length !== tasks[s.task - 1].steps.length) throw new Error(`${s.task} ${s.name}: wrong number of steps`);

mkdirSync("evals/out", { recursive: true });
for (const model of models) {
  const results = new Array(SOLUTIONS.length);
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < SOLUTIONS.length) {
      const i = next++, s = SOLUTIONS[i], started = Date.now();
      const { grade, raw } = await gradeByModel(tasks[s.task - 1], s.solution, AbortSignal.timeout(180_000), model).catch((e) => ({ grade: undefined, raw: `ERROR ${e.message}` }));
      results[i] = { ...s, got: grade?.steps.map((x) => x.points), seconds: (Date.now() - started) / 1000, raw };
    }
  }));
  writeFileSync(`evals/out/grade-${model.replaceAll("/", "_")}.json`, JSON.stringify(results, null, 2));
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  let exact = 0, near = 0, unread = 0, stepsRight = 0, stepsAll = 0, kind = 0, strict = 0;
  console.log(`\n===== ${model}`);
  for (const r of results) {
    const want = sum(r.steps), got = r.got ? sum(r.got) : undefined;
    if (got === undefined) unread++;
    else {
      if (got === want) exact++;
      if (Math.abs(got - want) <= 1) near++;
      if (got > want) kind++;
      if (got < want) strict++;
      r.got.forEach((g: number, i: number) => { stepsAll++; if (g === r.steps[i]) stepsRight++; });
    }
    console.log(`${got === want ? "+" : "-"} №${r.task} ${r.name}: want ${want} [${r.steps}], got ${got ?? "unread"} [${r.got ?? r.raw.slice(0, 120)}]`);
  }
  const t = results.map((r) => r.seconds).sort((a, b) => a - b);
  console.log(`same total ${exact}/${results.length}, within 1 point ${near}/${results.length}, too kind ${kind}, too strict ${strict}, unread ${unread}; steps ${stepsRight}/${stepsAll}; median ${t[t.length >> 1].toFixed(1)} s`);
}
