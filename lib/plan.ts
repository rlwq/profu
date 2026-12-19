// Mock forecast. Topic names come from the official exam programme,
// the order, the dependencies and the numbers are ours.
export type Step = { name: string; risk: number; was?: number; note?: string };

export const EXAM_POINTS = 50;
export const OTHER_RISK = 1;

export const FIRST_PLAN: Step[] = [
  { name: "Неравенства и системы уравнений", risk: 7 },
  { name: "Формулы сокращённого умножения", risk: 0, note: "В пробнике не было, но без них не решить следующую тему" },
  { name: "Алгебраические отношения", risk: 5, note: "Сначала: формулы сокращённого умножения" },
  { name: "Прямоугольный треугольник", risk: 3 },
  { name: "Площади", risk: 0, note: "В пробнике не было, но нужны для объёмов" },
  { name: "Объёмы тел", risk: 4, note: "Сначала: площади" },
  { name: "Функция II степени", risk: 2 },
];

export const CURRENT_PLAN: Step[] = FIRST_PLAN.map((s, i) => (i === 0 ? { ...s, was: s.risk, risk: s.risk - 1 } : s));

export const totalRisk = (plan: Step[]) => plan.reduce((sum, s) => sum + s.risk, OTHER_RISK);

/** "1 балл", "2,5 балла" */
export const inPoints = (n: number) => `${String(n).replace(".", ",")} ${pointsWord(n)}`;

export function pointsWord(n: number) {
  if (!Number.isInteger(n)) return "балла";
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return "балл";
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "балла";
  return "баллов";
}
