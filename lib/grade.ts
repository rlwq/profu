// The model gets the task, the official marking scheme and the pupil's solution, and gives points for each step.
// The code only reads them and adds them up. A second request explains the lost points: asking for both at once made the points worse.
import { checkFinal } from "./final.ts";
import { callModel, type ChatMessage } from "./provider.ts";

export type GradeTask = {
  text: string; answer: string; points: number; seen?: string | null; note?: string | null;
  steps: { points: number; text: string; rule?: string | null }[];
};
export type StepResult = { points: number; max: number; text: string; why: string };
export type Grade = { points: number; steps: StepResult[] };

const table = (task: GradeTask) => task.steps.map((s, i) => `Шаг ${i + 1} | баллы от 0 до ${s.points} | комментарий`).join("\n");

const VERDICTS = {
  right: "\nИтоговый ответ ученика верный, это проверила программа. Ход решения проверь сам.\n",
  wrong: "\nИтоговый ответ ученика неверный, это проверила программа. Найди первую ошибку: шаги до неё засчитай, последний шаг не засчитывай.\n",
};
const verdict = (task: GradeTask, solution: string) => {
  const final = checkFinal(task.answer, solution);
  return final ? VERDICTS[final] : "";
};

/** A wrong final answer never gets all the points of the last step, whatever the model says. */
function capLast(grade: Grade, task: GradeTask, solution: string): Grade {
  const last = grade.steps.at(-1);
  if (!last || last.points < last.max || checkFinal(task.answer, solution) !== "wrong") return grade;
  const steps = [...grade.steps.slice(0, -1), { ...last, points: last.max - 1, why: "Итоговый ответ неверный." }];
  return { points: grade.points - 1, steps };
}

export const gradePrompt = (task: GradeTask, solution: string) => `Проверь решение ученика по барему.

Задание: ${task.text}${task.seen ? `\nНа рисунке: ${task.seen}` : ""}

Барем:
Верный ответ: ${task.answer}
${task.steps.map((s, i) => `Шаг ${i + 1} (${s.points} б.): ${s.text}${s.rule ? ` (${s.rule})` : ""}`).join("\n")}${task.note ? `\nПримечание: ${task.note}` : ""}
Любой верный способ решения получает все баллы. Баллы только целые.

Решение ученика:
${solution.trim()}
${verdict(task, solution)}
Сначала коротко проверь каждую строку решения. Считай только то, что ученик написал сам.
Потом заполни таблицу, комментарии пиши для ученика:
ИТОГ
${table(task)}`;

const cleanComment = (text: string) => text
  .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
  .replace(/^[\s*|]*(?:комментарий:)?[\s*]*|[\s*|]+$/giu, "");

/** Returns nothing if the points for some step cannot be read, so that we never guess them. */
export function readGrade(raw: string, task: GradeTask): Grade | undefined {
  const steps: StepResult[] = [];
  for (const [i, { points: max, text }] of task.steps.entries()) {
    const row = [...raw.matchAll(new RegExp(`^\\W*(?:Шаг\\s*)?${i + 1}\\b[^|\\n]*\\|\\W*(\\d+)[^|\\n]*(?:\\|(.*))?$`, "gim"))].at(-1);
    if (!row) return;
    steps.push({ points: Math.min(Number(row[1]), max), max, text, why: cleanComment(row[2] ?? "") });
  }
  return { points: steps.reduce((n, s) => n + s.points, 0), steps };
}

export async function gradeByModel(task: GradeTask, solution: string, signal: AbortSignal, model?: string): Promise<{ grade?: Grade; raw: string }> {
  const messages: ChatMessage[] = [{ role: "user", content: gradePrompt(task, solution) }];
  const ask = async () => {
    const res = await callModel({ ...(model && { model }), temperature: 0, max_tokens: 2000, messages }, signal);
    return ((await res.json()).choices?.[0]?.message?.content ?? "") as string;
  };
  let raw = await ask();
  let grade = readGrade(raw, task);
  if (!grade && raw) {
    // On weak solutions the model sometimes talks at length and never gets to the table.
    messages.push({ role: "assistant", content: raw }, { role: "user", content: `Теперь напиши только таблицу, без другого текста:\n${table(task)}` });
    raw = await ask();
    grade = readGrade(raw, task);
  }
  return { grade: grade && capLast(grade, task, solution), raw };
}

export const explainPrompt = (task: GradeTask, solution: string, grade: Grade) => `Ученик 9 класса решал задание и потерял баллы. Объясни ему, за что.

Задание: ${task.text}${task.seen ? `\nНа рисунке: ${task.seen}` : ""}
Верный ответ: ${task.answer}

Решение ученика:
${solution.trim()}

Баллы сняты за шаги:
${grade.steps.flatMap((s, i) => (s.points < s.max ? [`Шаг ${i + 1}: ${s.text}`] : [])).join("\n")}

На каждый из этих шагов напиши одну строку: одно-два коротких предложения на «ты». Скажи, что не так именно в его решении, и что сделать, чтобы исправить. Не хвали и не повторяй название шага.
Ответь только такими строками:
${grade.steps.flatMap((s, i) => (s.points < s.max ? [`Шаг ${i + 1} | объяснение`] : [])).join("\n")}`;

/** Replaces the comments of the steps that lost points. The points stay as they are. */
export async function explainLost(task: GradeTask, solution: string, grade: Grade, signal: AbortSignal, model?: string): Promise<Grade> {
  if (grade.points === task.points) return grade;
  const res = await callModel({
    ...(model && { model }), temperature: 0, max_tokens: 900,
    messages: [{ role: "user", content: explainPrompt(task, solution, grade) }],
  }, signal);
  const raw: string = (await res.json()).choices?.[0]?.message?.content ?? "";
  const steps = grade.steps.map((s, i) => {
    const line = s.points < s.max && raw.match(new RegExp(`^\\W*Шаг\\s*${i + 1}\\b[^|\\n]*\\|(.+)$`, "im"))?.[1];
    return line ? { ...s, why: cleanComment(line) } : s;
  });
  return { ...grade, steps };
}
