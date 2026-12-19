export type Step = { name: string; risk: number; was?: number };

/** "1 балл", "2,5 балла" */
export const inPoints = (n: number) => `${String(n).replace(".", ",")} ${pointsWord(n)}`;

export function pointsWord(n: number) {
  if (!Number.isInteger(n)) return "балла";
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return "балл";
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "балла";
  return "баллов";
}
