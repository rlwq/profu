import "server-only";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { findPages, toNote } from "./books";
import { embed } from "./embed";
import type { Grade, GradeTask } from "./grade";
import type { Solved } from "./progress";

const db = new DatabaseSync("profu.db");
db.exec(`
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, exam_id TEXT NOT NULL, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS answers (
    attempt_id TEXT NOT NULL REFERENCES attempts(id), number INTEGER NOT NULL,
    solution TEXT NOT NULL, points INTEGER, steps TEXT, PRIMARY KEY (attempt_id, number)
  );
`);
// A test on one topic is an attempt too. It belongs to the mock exam whose plan it changes.
if (!db.prepare("SELECT 1 FROM pragma_table_info('attempts') WHERE name = 'parent_id'").get()) {
  db.exec("ALTER TABLE attempts ADD COLUMN parent_id TEXT REFERENCES attempts(id)");
}

export async function findNotes(question: string) {
  // The plan asks about a topic in these words, and only the topic matters.
  const topic = question.match(/^Объясни мне тему «(.+)»$/)?.[1] ?? question;
  return findPages(db, topic, await embed("query", topic)).map(toNote);
}

export type Blank = { label: string; value: string };
export type FullTask = GradeTask & { number: number; topic: string; blanks?: Blank[]; image: string | null; caption: string | null };

type TaskRow = Omit<FullTask, "steps" | "blanks"> & { id: string; blanks: string | null };

function toTask({ id, blanks, ...row }: TaskRow): FullTask {
  const steps = db.prepare("SELECT points, text, rule FROM steps WHERE task_id = ? ORDER BY position").all(id) as FullTask["steps"];
  return { ...row, steps, blanks: blanks ? JSON.parse(blanks) : undefined };
}

/** Full tasks with right answers and marking schemes. Never send them to the browser as they are. */
export const getTasks = (examId: string) =>
  (db.prepare("SELECT * FROM tasks WHERE exam_id = ? ORDER BY number").all(examId) as TaskRow[]).map(toTask);

export type Answer = { number: number; solution: string; grade?: Grade };
type AnswerRow = { number: number; solution: string; points: number | null; steps: string | null };

const toAnswer = ({ number, solution, points, steps }: AnswerRow): Answer =>
  ({ number, solution, grade: points === null ? undefined : { points, steps: JSON.parse(steps!) } });

export function saveAttempt(examId: string, answers: Answer[], parentId?: string) {
  const id = randomUUID();
  db.exec("BEGIN");
  try {
    db.prepare("INSERT INTO attempts (id, exam_id, created_at, parent_id) VALUES (?, ?, ?, ?)").run(id, examId, new Date().toISOString(), parentId ?? null);
    const insert = db.prepare("INSERT INTO answers VALUES (?, ?, ?, ?, ?)");
    for (const { number, solution, grade } of answers) {
      insert.run(id, number, solution, grade?.points ?? null, grade ? JSON.stringify(grade.steps) : null);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return id;
}

export type Attempt = { examId: string; parentId: string | null; answers: Answer[] };

export function getAttempt(id: string): Attempt | undefined {
  const attempt = db.prepare("SELECT exam_id AS examId, parent_id AS parentId FROM attempts WHERE id = ?").get(id) as Omit<Attempt, "answers"> | undefined;
  if (!attempt) return;
  const answers = (db.prepare("SELECT * FROM answers WHERE attempt_id = ? ORDER BY number").all(id) as AnswerRow[]).map(toAnswer);
  return { ...attempt, answers };
}

export function saveGrade(attemptId: string, number: number, grade: Grade) {
  db.prepare("UPDATE answers SET points = ?, steps = ? WHERE attempt_id = ? AND number = ?").run(grade.points, JSON.stringify(grade.steps), attemptId, number);
}

/** The answered tasks for the page with the results. No right answers inside. */
export const getResults = ({ examId, answers }: Attempt) =>
  getTasks(examId).flatMap(({ number, topic, points, text, image, caption, blanks }) => {
    const answer = answers.find((a) => a.number === number);
    return answer ? [{ number, topic, points, text, image, caption, blanks: blanks?.map((b) => b.label), solution: answer.solution, grade: answer.grade }] : [];
  });

/** Graded tests of one mock exam, the oldest first. */
export const getTests = (parentId: string) => db.prepare(`
  SELECT t.id AS taskId, t.topic, t.points, w.points AS got
  FROM attempts a JOIN answers w ON w.attempt_id = a.id JOIN tasks t ON t.exam_id = a.exam_id AND t.number = w.number
  WHERE a.parent_id = ? AND w.points IS NOT NULL ORDER BY a.created_at
`).all(parentId) as (Solved & { taskId: string })[];

/** Tasks on the topic from the exams of other years that the pupil has not seen graded yet, the biggest first. */
function freshTasks(parentId: string, topic: string) {
  const done = new Set(getTests(parentId).map((t) => t.taskId));
  return (db.prepare(`
    SELECT t.id, t.exam_id AS examId, t.number, e.year FROM tasks t JOIN exams e ON e.id = t.exam_id JOIN exams own ON own.subject = e.subject
    WHERE own.id = (SELECT exam_id FROM attempts WHERE id = ?) AND e.id <> own.id AND t.topic = ? ORDER BY t.points DESC, e.year DESC
  `).all(parentId, topic) as { id: string; examId: string; number: number; year: number }[]).filter((t) => !done.has(t.id));
}

/** The next task for a test, with only what the pupil may see. */
export function nextTask(parentId: string, topic: string) {
  const next = freshTasks(parentId, topic)[0];
  if (!next) return;
  const { number, points, text, image, caption, blanks } = getTasks(next.examId).find((t) => t.number === next.number)!;
  return { examId: next.examId, year: next.year, task: { number, points, text, image, caption, blanks: blanks?.map((b) => b.label) } };
}

export const isFresh = (parentId: string, topic: string, examId: string, number: number) =>
  freshTasks(parentId, topic).some((t) => t.examId === examId && t.number === number);

/** Is there anything to solve on the topic besides this test? */
export const hasMoreTasks = (parentId: string, topic: string, { examId, answers }: Attempt) =>
  freshTasks(parentId, topic).some((t) => t.examId !== examId || t.number !== answers[0].number);
