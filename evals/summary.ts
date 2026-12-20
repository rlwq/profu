// npm run eval:summary — instantly prints the benchmark table from saved evals/out/*.json runs.
import { readdirSync, readFileSync } from "node:fs";

type Row = { subject?: string; task: number; name: string; steps: number[]; got?: number[]; seconds: number; raw: string };
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (a: number, b: number) => `${a} / ${b} (${Math.round((100 * a) / b)}%)`;

for (const file of readdirSync("evals/out").filter((f) => f.endsWith(".json")).sort()) {
  const rows = JSON.parse(readFileSync(`evals/out/${file}`, "utf8")) as Row[];
  const done = rows.filter((r) => Array.isArray(r.got));
  let stepExact = 0, stepNear = 0, stepAll = 0, taskNear = 0, gap = 0;
  for (const r of done) {
    const want = sum(r.steps), got = sum(r.got!);
    if (Math.abs(got - want) <= 1) taskNear++;
    gap += Math.abs(got - want);
    r.got!.forEach((g, i) => {
      stepAll++;
      if (g === r.steps[i]) stepExact++;
      if (Math.abs(g - r.steps[i]) <= 1) stepNear++;
    });
  }
  const times = rows.map((r) => r.seconds).sort((a, b) => a - b);
  const median = times[times.length >> 1]?.toFixed(1) ?? "—";
  console.log(`\n=== ${file.replace(/^grade-|\.json$/g, "")} ===`);
  console.log(`  Barem steps (±1 pt): ${pct(stepNear, stepAll)}`);
  console.log(`  Exact barem steps:   ${pct(stepExact, stepAll)}`);
  console.log(`  Task score (±1 pt):  ${pct(taskNear, done.length)}`);
  console.log(`  Avg gap vs teacher:  ${(gap / done.length).toFixed(2)} pt / task`);
  console.log(`  Median speed:        ${median} sec / task`);
}
