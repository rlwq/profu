// Scripted lesson for the mock-up: each step waits for one answer.
export type StepId = "sys" | "sys2" | "ineq" | "ineq2";
export type Turn = { text: string; reply: string[]; win?: boolean };

const number = (v: string) => Number(v.match(/\d+([.,]\d+)?/)?.[0].replace(",", ".") ?? NaN);

type Step = { ok: (answer: string) => boolean; next?: StepId; yes?: string[]; no: string };

const STEPS: Record<StepId, Step> = {
  sys: {
    ok: (v) => number(v) === 8,
    next: "sys2",
    yes: [
      "Верно, $x = 20 - 12 = 8$. Пшеницы $8$ кг, и решение теперь полное.",
      "Теперь похожая задача, уже без подсказок. Килограмм яблок стоит $8$ лей, а килограмм груш $12$ лей. За $10$ кг фруктов заплатили $96$ лей. Сколько килограммов яблок купили?",
    ],
    no: "Пока не сходится. Всего было $20$ кг, а овса $12$ кг.",
  },
  sys2: { ok: (v) => number(v) === 6, no: "Пока не сходится. Обозначь яблоки за $x$, а груши за $y$ и составь систему." },
  ineq: {
    ok: (v) => /мин|отриц|^[-−]/i.test(v),
    next: "ineq2",
    yes: [
      "Верно: $-x - 4x < -10$, то есть $-5x < -10$ и $x > 2$. Наименьшее натуральное число здесь $3$.",
      "Теперь похожее задание, уже без подсказок. Найди наименьшее натуральное решение неравенства $x(2x - 3) < 2x^2 + x - 12$.",
    ],
    no: "Подумай ещё: когда слагаемое переходит через знак неравенства, его знак меняется.",
  },
  ineq2: { ok: (v) => number(v) === 4, no: "Пока не сходится. Раскрой скобки и перенеси всё с $x$ в одну сторону." },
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

export function answer(step: StepId | undefined, text: string): { step?: StepId; turn: Turn } {
  if (!step) return { turn: { text, reply: ["Здесь ответит модель. Пока она не подключена."] } };
  const s = STEPS[step];
  if (!s.ok(text)) return { step, turn: { text, reply: [s.no] } };
  return s.next ? { step: s.next, turn: { text, reply: s.yes! } } : { turn: { text, reply: [], win: true } };
}
