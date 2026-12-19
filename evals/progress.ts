// node evals/progress.ts: checks how tests change the plan.
import assert from "node:assert/strict";
import { planOf } from "../lib/progress.ts";

const mock = [{ topic: "Дроби", points: 6, got: 0 }, { topic: "Проценты", points: 5, got: 4 }, { topic: "Функции", points: 4, got: 4 }];
const right = (topic: string) => ({ topic, points: 5, got: 5 });
const wrong = (topic: string) => ({ topic, points: 5, got: 0 });

assert.deepEqual(planOf(mock, []).map((s) => [s.name, s.risk, s.was]), [["Дроби", 6, undefined], ["Проценты", 1, undefined]]);
assert.deepEqual(planOf(mock, [right("Дроби")])[0], { name: "Дроби", risk: 4, was: 6 });
assert.equal(planOf(mock, [right("Дроби"), right("Дроби")])[0].risk, 2.5);
assert.equal(planOf(mock, [right("Проценты")])[1].risk, 0.5);
assert.equal(planOf(mock, [wrong("Функции")])[1].risk, 1.5); // a topic can come back
assert.equal(planOf(mock, [wrong("Дроби")])[0].was, undefined);
console.log("plan: ok");
