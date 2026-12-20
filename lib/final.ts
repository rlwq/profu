// Compares the pupil's final answer with the right one, so that the model cannot miss a wrong number.
// Says nothing when it is not sure, and then the model decides alone.

/** What stands after the last "Răspuns". "Răspuns - 6" has a dash, "Răspuns: -6" a minus. */
const finalOf = (solution: string) => solution.match(/[\s\S]*(?<!\p{L})r[ăa]spuns(?:ul)?(?!\p{L})\s*(?:[–—-]\s+)?[:.=]*\s*([\s\S]*)$/iu)?.[1];

const plain = (text: string) => text
  .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
  .replace(/\\sqrt\{([^{}]*)\}|sqrt\s*\(?(\d+)\)?|(?:radical|r[ăa]d[ăa]cin[ăa])\s+din\s+(\d+)/gi, (_, a, b, c) => `√${a ?? b ?? c}`)
  .replace(/\\[;, ]/g, " ").replace(/\\left|\\right|\$/g, "").replace(/[−–]/g, "-")
  .replace(/(cm|dm|mm|m)\s*(?:\^\s*\{?[23]\}?|[²³23](?!\d))/gi, "$1") // cm²
  .replace(/([a-z])(?:_?\{?\d\}?|[₁₂])\s*(?==)/gi, "$1 ") // x₁ =
  .replace(/(\d)\s*\*\s*√/g, "$1√").replace(/(\d),(\d)/g, "$1.$2");

function numbers(text: string): { value: number; exact: boolean }[] {
  return [...text.matchAll(/(?<![\w.])(-\s*)?(?:(\d+(?:\.\d+)?)\s*(?:√\s*(\d+))?|√\s*(\d+))(?:\s*\/\s*(\d+(?:\.\d+)?))?/g)].map((m) => {
    const root = m[3] ?? m[4];
    return { value: (m[1] ? -1 : 1) * Number(m[2] ?? 1) * Math.sqrt(Number(root ?? 1)) / Number(m[5] ?? 1), exact: root === undefined };
  });
}

const WORDS: [RegExp, RegExp][] = [
  [/(?<!\p{L})(?:da|[îi]ncape|va [îi]nc[ăa]pea|ajunge)(?!\p{L})/iu, /(?<!\p{L})nu(?!\p{L})/iu],
  [/descresc/i, /(?<!des)cresc/i],
];

export function checkFinal(right: string, solution: string): "right" | "wrong" | undefined {
  const given = finalOf(solution);
  if (!given?.trim()) return;
  for (const [yes, no] of WORDS) {
    if (!yes.test(right)) continue;
    const [isYes, isNo] = [yes.test(given), no.test(given)];
    return isNo ? "wrong" : isYes ? "right" : undefined;
  }
  const a = plain(right), b = plain(given);
  const want = numbers(a), got = numbers(b);
  if (!want.length || !got.length) return;
  // A root may be given as a rounded decimal.
  const same = (w: (typeof want)[number], g: (typeof got)[number]) => Math.abs(w.value - g.value) <= (w.exact ? 1e-9 : Math.abs(w.value) * 0.005);
  if (want.some((w) => !got.some((g) => same(w, g)))) return "wrong";
  if (got.length !== want.length) return;
  const interval = /[([]\s*-?\d[^()[\]]*;[^()[\]]*[)\]]/;
  if (interval.test(a)) return a.match(interval)![0].replace(/\s/g, "") === b.match(interval)?.[0].replace(/\s/g, "") ? "right" : undefined;
  // "12 kg de grâu și 8 kg de ovăz" has the right numbers in the wrong places. In a set the order means nothing.
  return a.includes("{") || want.every((w, i) => same(w, got[i])) ? "right" : undefined;
}
