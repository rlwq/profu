export type Step = { name: string; risk: number; was?: number };

/** "1 point", "2.5 points" */
export const inPoints = (n: number) => `${n} ${pointsWord(n)}`;
export const pointsWord = (n: number) => (n === 1 ? "point" : "points");
