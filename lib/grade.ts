// The model gets the task, the official marking scheme and the pupil's solution, and gives points for each step.
// The code only reads them and adds them up. A second request explains the lost points: asking for both at once made the points worse.
import { checkFinal } from "./final.ts";
import { callModel, type ChatMessage } from "./provider.ts";

export type GradeTask = {
  text: string; answer: string; points: number; seen?: string | null; note?: string | null;
  sources?: { label: string; text?: string | null; seen?: string | null }[];
  /** The answer in the marking scheme is only an example, and others may be right too. */
  open?: boolean | number;
  steps: { points: number; text: string; rule?: string | null }[];
};
export type StepResult = { points: number; max: number; text: string; why: string };
export type Grade = { points: number; steps: StepResult[] };

const table = (task: GradeTask) => task.steps.map((s, i) => `Step ${i + 1} | points from 0 to ${s.points} | comment in Romanian`).join("\n");

const context = (task: GradeTask) => [
  ...(task.sources ?? []).map((s) => `\n\n${s.label === "text" ? "Text" : `Source ${s.label}`}: ${s.text ?? `(picture) ${s.seen}`}`),
  ...(task.seen ? [`\nIn the picture: ${task.seen}`] : []),
].join("");

const VERDICTS = {
  right: "\nThe pupil's final answer is right, a program has checked it. Check the steps yourself.\n",
  wrong: "\nThe pupil's final answer is wrong, a program has checked it. Find the first mistake: the steps before it get their points, the last step gets none.\n",
};
const verdict = (task: GradeTask, solution: string) => {
  if (task.open) return `\nA program has counted the sentences in the answer: ${solution.split(/[.!?…]+(?:\s|$)|\n+/).filter((s) => /\p{L}{2}/u.test(s)).length}.\n`;
  const final = !task.open && checkFinal(task.answer, solution);
  return final ? VERDICTS[final] : "";
};

/** The last step is the final answer, and code checks numbers better than the model: a wrong one never gets all its points, a right one always does. */
function fixLast(grade: Grade, task: GradeTask, solution: string): Grade {
  const last = grade.steps.at(-1), final = task.open ? undefined : checkFinal(task.answer, solution);
  // "Yes, it fits" can be a guess, so words alone do not earn the points.
  const points = !last ? 0 : final === "wrong" ? 0 : final === "right" && /\d/.test(task.answer) ? last.max : last.points;
  if (!last || points === last.points) return grade;
  const steps = [...grade.steps.slice(0, -1), { ...last, points, why: final === "wrong" ? "Răspunsul final este greșit." : "" }];
  return { points: grade.points + points - last.points, steps };
}

export const gradePrompt = (task: GradeTask, solution: string) => `Grade a pupil's solution by the official marking scheme. The exam is in Romanian.

Task: ${task.text}${context(task)}

Marking scheme:
${task.open ? "Example of an answer" : "Right answer"}: ${task.answer}
${task.steps.map((s, i) => `Step ${i + 1} (${s.points} p.): ${s.text}${s.rule ? ` (${s.rule})` : ""}`).join("\n")}${task.note ? `\nNote: ${task.note}` : ""}
${task.open ? "The example lists different possible answers separated by semicolons, one of them is enough. Another right answer gets full points too, and a wrong or off-topic one gets nothing. A short but right answer gets all the points of the step: do not ask for what is not in the task or the marking scheme. Give 0 for what the pupil did not write: if three things are needed and there is only one, the other two steps get 0, and the same thing never counts twice. Language mistakes do not cost points." : "Any right method gets full points (plain-text keyboard math like d or D for Δ, sqrt for √, 3(-4) for 3·(-4) is accepted). Give a step its points if the pupil obtained what that step of the marking scheme requires, and 0 if that step is missing or its result is wrong."} Points are whole numbers only.

Pupil's solution:
${solution.trim()}
${verdict(task, solution)}
First check every line of the solution briefly. Count only what the pupil wrote.
Then fill in the table:
TOTAL
${table(task)}`;

const cleanComment = (text: string) => text
  .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
  .replace(/^[\s*|]*(?:comment|comentariu|explica[țt]ie(?:\s+scurt[ăa])?)\s*:?[\s*]*|[\s*|]+$/giu, "")
  .trim()
  .replace(/^\p{Ll}/u, (c) => c.toUpperCase());

const letters = (text: string) => ` ${text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z]+/g, " ")} `;

/** Every step is "old form → new form", so code can see which of them the pupil changed. */
export function gradeChanges(task: GradeTask, solution: string): Grade | undefined {
  const pairs = task.steps.map((s) => s.text.split(" → "));
  if (!pairs.every((p) => p.length === 2)) return;
  const given = letters(solution);
  const steps = task.steps.map(({ points: max, text }, i) => {
    const ok = given.includes(letters(pairs[i][1])) && !given.includes(letters(pairs[i][0]));
    return { points: ok ? max : 0, max, text, why: ok ? "" : `Trebuia „${pairs[i][1]}”.` };
  });
  return { points: steps.reduce((n, s) => n + s.points, 0), steps };
}

/** Returns nothing if the points for some step cannot be read, so that we never guess them. */
export function readGrade(raw: string, task: GradeTask): Grade | undefined {
  const steps: StepResult[] = [];
  for (const [i, { points: max, text }] of task.steps.entries()) {
    const row = [...raw.matchAll(new RegExp(`^\\W*(?:(?:Step|Pasul)\\s*)?${i + 1}\\b[^|\\n]*\\|\\W*(\\d+)[^|\\n]*(?:\\|(.*))?$`, "gim"))].at(-1);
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
    messages.push({ role: "assistant", content: raw }, { role: "user", content: `Now write only the table, with no other text:\n${table(task)}` });
    raw = await ask();
    grade = readGrade(raw, task);
  }
  return { grade: grade && fixLast(grade, task, solution), raw };
}

export const explainPrompt = (task: GradeTask, solution: string, grade: Grade) => `Un elev din clasa a 9-a a rezolvat o sarcină și a pierdut puncte. Explică scurt de ce, comparând direct cu baremul.

Sarcina: ${task.text}${context(task)}
${task.open ? "Exemplu de răspuns" : "Răspunsul corect"}: ${task.answer}

Baremul oficial și punctele acordate:
${grade.steps.map((s, i) => `Pasul ${i + 1} (${s.points}/${s.max} p.): ${s.text}`).join("\n")}

Rezolvarea elevului:
${solution.trim()}

1) Scrie mai întâi „VERIFICARE:” (2-3 rânduri scurte) unde compari fiecare rând al elevului cu pașii din barem ca să vezi exact unde a apărut eroarea sau ce pas lipsește.
2) Apoi, DOAR pentru pașii unde elevul a pierdut puncte (${grade.steps.flatMap((s, i) => (s.points < s.max ? [`Pasul ${i + 1}`] : [])).join(", ")}), scrie câte un singur rând foarte scurt (maximum 18 cuvinte, în română, la persoana a doua „tu”): spune strict ce lipsește sau ce pas a fost greșit față de barem. NU face calcule noi din cap și NU rescrie toată rezolvarea!
${grade.steps.flatMap((s, i) => (s.points < s.max ? [`Pasul ${i + 1} | explicație scurtă`] : [])).join("\n")}`;

/** Replaces the comments of the steps that lost points. The points stay as they are. */
export async function explainLost(task: GradeTask, solution: string, grade: Grade, signal: AbortSignal, model?: string): Promise<Grade> {
  if (grade.points === task.points || gradeChanges(task, solution)) return grade;
  const res = await callModel({
    ...(model && { model }), temperature: 0, max_tokens: 1400,
    messages: [{ role: "user", content: explainPrompt(task, solution, grade) }],
  }, signal);
  const raw: string = (await res.json()).choices?.[0]?.message?.content ?? "";
  const steps = grade.steps.map((s, i) => {
    const line = s.points < s.max && [...raw.matchAll(new RegExp(`^\\W*Pasul\\s*${i + 1}\\b[^|\\n]*\\|(.+)$`, "gim"))].at(-1)?.[1];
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
  const list = found.slice(0, 12).map((f) => (f.wrong && f.right ? `${f.wrong} → ${f.right}` : f.right ? `lipsește „${f.right}”` : `în plus „${f.wrong}”`)).join("; ");
  const why = [count ? `Greșeli: ${count}. ${list}${found.length > 12 ? " și altele" : ""}.` : "", share <= 0.5 ? "Este scrisă doar jumătate din lucrare, de aceea punctele se împart la doi." : ""].filter(Boolean).join(" ");
  return { grade: { points, steps: [{ points, max, text: name, why }] }, raw };
}
