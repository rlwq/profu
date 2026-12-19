import type { Step } from "./plan.ts";

/** One task the pupil solved: how many points it gives and how many of them the pupil got. */
export type Solved = { topic: string; points: number; got: number };

const half = (n: number) => Math.round(n * 2) / 2;

/**
 * Points at risk in each topic, the biggest first.
 * The mock exam gives the first confidence in a topic, from 0 to 1. Each test then moves it one third of the way to its own result,
 * so one lucky or unlucky task does not decide everything.
 */
export function planOf(mock: Solved[], tests: Solved[]): Step[] {
  const topics = new Map<string, { points: number; got: number }>();
  for (const { topic, points, got } of mock) {
    const t = topics.get(topic) ?? { points: 0, got: 0 };
    topics.set(topic, { points: t.points + points, got: t.got + got });
  }
  return [...topics].map(([name, { points, got }]) => {
    const was = points - got;
    const own = tests.filter((t) => t.topic === name);
    const confidence = own.reduce((c, t) => c + (t.got / t.points - c) / 3, got / points);
    const risk = own.length ? half(points * (1 - confidence)) : was;
    return { name, risk, was: own.length && risk !== was ? was : undefined };
  }).filter((s) => s.risk > 0).sort((a, b) => b.risk - a.risk);
}
