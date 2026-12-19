// The model gets the task, the official marking scheme and the pupil's solution, and gives points for each step.
// The code only reads them and adds them up. A second request explains the lost points: asking for both at once made the points worse.
import { checkFinal } from "./final.ts";
import { callModel, type ChatMessage } from "./provider.ts";

export type GradeTask = {
  text: string; answer: string; points: number; seen?: string | null; note?: string | null;
  sources?: { label: string; text?: string | null; seen?: string | null }[];
  language?: "ru" | "ro";
  /** The answer in the marking scheme is only an example, and others may be right too. */
  open?: boolean | number;
  steps: { points: number; text: string; rule?: string | null }[];
};
export type StepResult = { points: number; max: number; text: string; why: string };
export type Grade = { points: number; steps: StepResult[] };

const table = (task: GradeTask) => task.steps.map((s, i) => `Шаг ${i + 1} | баллы от 0 до ${s.points} | комментарий`).join("\n");

const context = (task: GradeTask) => [
  ...(task.sources ?? []).map((s) => `\n\n${s.label === "text" ? "Текст" : `Источник ${s.label}`}: ${s.text ?? `(картинка) ${s.seen}`}`),
  ...(task.seen ? [`\nНа рисунке: ${task.seen}`] : []),
  ...(task.language === "ro" ? ["\nЭто экзамен по румынскому языку: ученик отвечает по-румынски, а комментарии ему нужны по-русски."] : []),
].join("");

const VERDICTS = {
  right: "\nИтоговый ответ ученика верный, это проверила программа. Ход решения проверь сам.\n",
  wrong: "\nИтоговый ответ ученика неверный, это проверила программа. Найди первую ошибку: шаги до неё засчитай, последний шаг не засчитывай.\n",
};
const verdict = (task: GradeTask, solution: string) => {
  if (task.open) return `\nПрограмма посчитала: предложений в ответе ${solution.split(/[.!?…]+(?:\s|$)|\n+/).filter((s) => /\p{L}{2}/u.test(s)).length}.\n`;
  const final = !task.open && checkFinal(task.answer, solution);
  return final ? VERDICTS[final] : "";
};

/** A wrong final answer never gets all the points of the last step, whatever the model says. */
function capLast(grade: Grade, task: GradeTask, solution: string): Grade {
  const last = grade.steps.at(-1);
  if (task.open || !last || last.points < last.max || checkFinal(task.answer, solution) !== "wrong") return grade;
  const steps = [...grade.steps.slice(0, -1), { ...last, points: last.max - 1, why: "Итоговый ответ неверный." }];
  return { points: grade.points - 1, steps };
}

export const gradePrompt = (task: GradeTask, solution: string) => `Проверь решение ученика по барему.

Задание: ${task.text}${context(task)}

Барем:
${task.open ? "Пример ответа" : "Верный ответ"}: ${task.answer}
${task.steps.map((s, i) => `Шаг ${i + 1} (${s.points} б.): ${s.text}${s.rule ? ` (${s.rule})` : ""}`).join("\n")}${task.note ? `\nПримечание: ${task.note}` : ""}
${task.open ? "В примере через точку с запятой перечислены разные варианты, ученику хватит одного. Другой верный ответ тоже получает все баллы, а неверный или не по теме не получает ничего. Короткий, но верный ответ получает все баллы шага: не требуй того, чего нет в задании и в бареме. За то, чего ученик не написал, ставь 0: если нужны три пункта, а есть один, то два остальных шага получают 0, и один и тот же пункт не считай дважды. Ошибки в языке не снижают баллы." : "Любой верный способ решения получает все баллы."} Баллы только целые.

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

const letters = (text: string) => ` ${text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z]+/g, " ")} `;

/** Every step is "old form → new form", so code can see which of them the pupil changed. */
export function gradeChanges(task: GradeTask, solution: string): Grade | undefined {
  const pairs = task.steps.map((s) => s.text.split(" → "));
  if (!pairs.every((p) => p.length === 2)) return;
  const given = letters(solution);
  const steps = task.steps.map(({ points: max, text }, i) => {
    const ok = given.includes(letters(pairs[i][1])) && !given.includes(letters(pairs[i][0]));
    return { points: ok ? max : 0, max, text, why: ok ? "" : `Нужно «${pairs[i][1]}».` };
  });
  return { points: steps.reduce((n, s) => n + s.points, 0), steps };
}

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
  const changed = gradeChanges(task, solution);
  if (changed) return { grade: changed, raw: "" };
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

Задание: ${task.text}${context(task)}
${task.open ? "Пример ответа" : "Верный ответ"}: ${task.answer}

Решение ученика:
${solution.trim()}

Баллы сняты за шаги:
${grade.steps.flatMap((s, i) => (s.points < s.max ? [`Шаг ${i + 1}: ${s.text}`] : [])).join("\n")}

На каждый из этих шагов напиши одну строку: одно-два коротких предложения на «ты». Скажи, что не так именно в его решении, и что сделать, чтобы исправить. Не хвали и не повторяй название шага.
Ответь только такими строками:
${grade.steps.flatMap((s, i) => (s.points < s.max ? [`Шаг ${i + 1} | объяснение`] : [])).join("\n")}`;

/** Replaces the comments of the steps that lost points. The points stay as they are. */
export async function explainLost(task: GradeTask, solution: string, grade: Grade, signal: AbortSignal, model?: string): Promise<Grade> {
  if (grade.points === task.points || gradeChanges(task, solution)) return grade;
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

const correctPrompt = (text: string) => `Corectează greșelile de ortografie, de gramatică și de punctuație din textul unui elev. Nu schimba stilul, nu înlocui cuvintele corecte, nu schimba persoana și nu transforma „dumneavoastră” în „tu”, nu adăuga și nu șterge idei. Păstrează rândurile.
Scrie numai textul corectat, fără explicații.

${text}`;

// Every kind of quotes, dashes and the two ways to write ș and ț are the same for us.
const tokens = (text: string) => text.normalize("NFC").replaceAll("ş", "ș").replaceAll("ţ", "ț").replaceAll("Ş", "Ș").replaceAll("Ţ", "Ț")
  .replace(/["«»„”“*`]|(?<=^|\s)[-–—•]+(?=\s)/g, " ").replace(/[’ʼ]/g, "'").match(/[\p{L}\p{N}]+(?:[-'][\p{L}\p{N}]+)*-?|[.,!?;:]/gu) ?? [];

/** What has to change to get from one text to the other, word by word. */
export function findMistakes(text: string, corrected: string): { wrong: string; right: string; count: number }[] {
  const a = tokens(text), b = tokens(corrected);
  const common = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
  const found = [];
  for (let i = 0, j = 0; i < a.length || j < b.length; ) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; continue; }
    const [from, to] = [i, j];
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j])) {
      if (j >= b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) i++;
      else j++;
    }
    found.push({ wrong: a.slice(from, i).join(" "), right: b.slice(to, j).join(" "), count: Math.max(i - from, j - to) });
  }
  return found;
}

/** The model only writes all the answers without mistakes. The code compares, counts and gives the points by the official table. */
export async function gradeMistakes(task: GradeTask, text: string, share: number, signal: AbortSignal, model?: string): Promise<{ grade?: Grade; raw: string }> {
  const res = await callModel({ ...(model && { model }), temperature: 0, max_tokens: 4000, messages: [{ role: "user", content: correctPrompt(text) }] }, signal);
  const raw: string = (await res.json()).choices?.[0]?.message?.content ?? "";
  const found = findMistakes(text, raw);
  const count = found.reduce((n, f) => n + f.count, 0);
  // More than that is another text and not a corrected one.
  if (count > tokens(text).length * 0.6) return { raw };
  const [{ points: max, text: name }] = task.steps;
  const table = Math.max(0, max - Math.floor(count / 4)); // 0-3 mistakes cost nothing, then every four cost a point
  const points = share <= 0.5 ? Math.floor(table / 2) : table;
  const list = found.slice(0, 12).map((f) => (f.wrong && f.right ? `${f.wrong} → ${f.right}` : f.right ? `пропущено «${f.right}»` : `лишнее «${f.wrong}»`)).join("; ");
  const why = [count ? `Ошибок: ${count}. ${list}${found.length > 12 ? " и другие" : ""}.` : "", share <= 0.5 ? "Написана только половина работы, поэтому баллов вдвое меньше." : ""].filter(Boolean).join(" ");
  return { grade: { points, steps: [{ points, max, text: name, why }] }, raw };
}
