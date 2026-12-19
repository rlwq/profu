import type { Reply } from "@/components/ModelReply";

// The lesson plan and the right answers are ours, so a correct answer is recognised without the model.
// Wrong answers and questions go to the model.
export type StepId = "sys" | "sys2" | "ineq" | "ineq2";
export type Turn = { text: string; reply: string[]; win?: boolean; model?: Reply };

// Only a short statement with a single number counts as an answer, "why 8?" does not.
const number = (v: string) => {
  const found = v.match(/[-−]?\d+([.,]\d+)?/g) ?? [];
  return found.length === 1 && v.length <= 30 && !v.includes("?") ? Number(found[0].replace("−", "-").replace(",", ".")) : NaN;
};

type Step = { ok: (answer: string) => boolean; next?: StepId; yes?: string[] };

const STEPS: Record<StepId, Step> = {
  sys: {
    ok: (v) => number(v) === 8,
    next: "sys2",
    yes: [
      "Верно, $x = 20 - 12 = 8$. Пшеницы $8$ кг, и решение теперь полное.",
      "Теперь похожая задача, уже без подсказок. Килограмм яблок стоит $8$ лей, а килограмм груш $12$ лей. За $10$ кг фруктов заплатили $96$ лей. Сколько килограммов яблок купили?",
    ],
  },
  sys2: { ok: (v) => number(v) === 6 },
  ineq: {
    ok: (v) => !v.includes("?") && /^\s*([-−]|(знак )?(станет )?(минус|отриц))/i.test(v),
    next: "ineq2",
    yes: [
      "Верно: $-x - 4x < -10$, то есть $-5x < -10$ и $x > 2$. Наименьшее натуральное число здесь $3$.",
      "Теперь похожее задание, уже без подсказок. Найди наименьшее натуральное решение неравенства $x(2x - 3) < 2x^2 + x - 12$.",
    ],
  },
  ineq2: { ok: (v) => number(v) === 4 },
};

export const OPENERS: { step: StepId; turn: Turn }[] = [
  {
    step: "sys",
    turn: {
      text: "Разобрать задание 9",
      reply: [
        "Система у тебя верная, допишем решение. Первой строкой объясни буквы: пусть пшеницы $x$ кг, а овса $y$ кг.",
        "Теперь покажи шаги после подстановки: $80 - 4y + 6y = 104$, отсюда $2y = 24$ и $y = 12$.",
        "Но $y$ это овёс. Сколько тогда пшеницы?",
      ],
    },
  },
  {
    step: "ineq",
    turn: {
      text: "Разобрать задание 6",
      reply: [
        "Раскрой скобки: $3x^2 - x < 3x^2 + 4x - 10$.",
        "$3x^2$ есть с обеих сторон, он уходит: $-x < 4x - 10$.",
        "Теперь перенеси $4x$ влево. Какой у него станет знак?",
      ],
    },
  },
];

/** The next turn if this is the right answer to the current step, otherwise nothing. */
export function accept(step: StepId | undefined, text: string): { step?: StepId; turn: Turn } | undefined {
  if (!step || !STEPS[step].ok(text)) return;
  const { next, yes } = STEPS[step];
  return next ? { step: next, turn: { text, reply: yes! } } : { turn: { text, reply: [], win: true } };
}
