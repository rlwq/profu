// node evals/progress.ts: checks how tests change the plan.
import assert from "node:assert/strict";
import { planOf } from "../lib/progress.ts";

const mock = [{ topic: "Fractions", points: 6, got: 0 }, { topic: "Percents", points: 5, got: 4 }, { topic: "Functions", points: 4, got: 4 }];
const right = (topic: string) => ({ topic, points: 5, got: 5 });
const wrong = (topic: string) => ({ topic, points: 5, got: 0 });

assert.deepEqual(planOf(mock, []).map((s) => [s.name, s.risk, s.was]), [["Fractions", 6, undefined], ["Percents", 1, undefined]]);
assert.deepEqual(planOf(mock, [right("Fractions")])[0], { name: "Fractions", risk: 4, was: 6 });
assert.equal(planOf(mock, [right("Fractions"), right("Fractions")])[0].risk, 2.5);
assert.equal(planOf(mock, [right("Percents")])[1].risk, 0.5);
assert.equal(planOf(mock, [wrong("Functions")])[1].risk, 1.5); // a topic can come back
assert.equal(planOf(mock, [wrong("Fractions")])[0].was, undefined);
console.log("plan: ok");
