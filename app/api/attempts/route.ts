import { gradeBlanks, gradeEmpty } from "@/lib/blanks";
import { getAttempt, getTasks, isFresh, saveAttempt } from "@/lib/db";

const MAX_CHARS = 4000;
const short = (v: unknown): v is string => typeof v === "string" && v.length <= MAX_CHARS;

/** Saves the pupil's answers to a mock exam, or to one task of a test when there is a parent. Boxes and empty answers are graded here, solutions are graded later one by one. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  let tasks = typeof body?.exam === "string" ? getTasks(body.exam) : [];
  const given = body?.answers;
  if (!tasks.length || !given || typeof given !== "object") return Response.json({ error: "Couldn’t read the answers." }, { status: 400 });

  const parent: unknown = body.parent;
  if (parent !== undefined) {
    const mock = typeof parent === "string" ? getAttempt(parent) : undefined;
    tasks = tasks.filter((t) => t.number === body.number);
    if (typeof parent !== "string" || !mock || mock.parentId || !tasks.length) return Response.json({ error: "There is no such task." }, { status: 404 });
    if (!isFresh(parent, tasks[0].topic, body.exam, tasks[0].number)) return Response.json({ error: "You have already solved this task." }, { status: 409 });
  }

  const answers = [];
  const wrote = (task: (typeof tasks)[number]) => (Array.isArray(given[task.number]) ? given[task.number] : []).filter(short).join("\n").trim();
  for (const task of tasks) {
    if (task.whole) {
      const all = tasks.filter((t) => !t.whole).map(wrote).filter(Boolean).join("\n\n");
      answers.push({ number: task.number, solution: all, grade: all ? undefined : gradeEmpty(task) });
      continue;
    }
    const parts: unknown[] = Array.isArray(given[task.number]) ? given[task.number] : [];
    if (!parts.every(short)) return Response.json({ error: `The answer to task ${task.number} is too long.` }, { status: 400 });
    if (task.blanks) {
      const values = task.blanks.map((_, i) => parts[i] ?? "");
      answers.push({ number: task.number, solution: values.join("\n"), grade: gradeBlanks(task, task.blanks.map((b) => b.value), values) });
    } else {
      const solution = (parts[0] ?? "").trim();
      answers.push({ number: task.number, solution, grade: solution ? undefined : gradeEmpty(task) });
    }
  }
  return Response.json({ id: saveAttempt(body.exam, answers, parent as string | undefined) });
}
