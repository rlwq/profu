// npm run seed: checks the records in data/ and fills the exam tables of profu.db from them.
// Only the exam tables are rebuilt, so the pupils' attempts are safe.
import { existsSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";
import katex from "katex";
import { HIST } from "../data/hist.ts";
import { MATH } from "../data/math.ts";
import { ROM } from "../data/rom.ts";

const { values } = parseArgs({ options: { db: { type: "string", default: "profu.db" } } });
const exams = [...MATH, ...ROM, ...HIST];
const sum = (xs: { points: number }[]) => xs.reduce((n, x) => n + x.points, 0);

const problems: string[] = [];
const used = new Set<string>();
for (const exam of exams) {
  const id = `${exam.subject}-${exam.year}`;
  const bad = (what: string) => problems.push(`${id}: ${what}`);
  if (sum(exam.tasks) !== exam.points) bad(`tasks give ${sum(exam.tasks)} points, not ${exam.points}`);
  const picture = (name?: string) => {
    if (!name) return;
    used.add(name);
    if (!existsSync(`public/tasks/${name}`)) bad(`no picture ${name}`);
  };
  exam.sources?.forEach((x) => picture(x.image));
  const labels = new Set(exam.sources?.map((x) => x.label));
  exam.tasks.forEach((t, i) => {
    const at = `task ${t.number}`;
    if (t.number !== i + 1) bad(`${at} is out of order`);
    if (sum(t.steps) !== t.points) bad(`${at}: steps give ${sum(t.steps)} points, not ${t.points}`);
    if (t.image && !t.seen) bad(`${at}: the picture is not described`);
    picture(t.image);
    for (const l of t.sources ?? []) if (!labels.has(l)) bad(`${at}: no source ${l}`);
    for (const text of [t.text, t.answer, ...(t.blanks ?? []).map((b) => b.label), ...t.steps.map((x) => x.text)]) {
      const parts = text.split("$");
      if (parts.length % 2 === 0) bad(`${at}: unpaired $ in "${text}"`);
      parts.forEach((p, n) => {
        if (n % 2) try { katex.renderToString(p, { strict: "error" }); } catch (e) { bad(`${at}: ${(e as Error).message}`); }
        else if (/\\[a-z]/i.test(p)) bad(`${at}: LaTeX outside $ in "${text}"`);
      });
    }
  });
}
for (const f of readdirSync("public/tasks")) if (!used.has(f)) problems.push(`unused picture ${f}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const db = new DatabaseSync(values.db);
db.exec(`
  PRAGMA foreign_keys = OFF;
  BEGIN;
  DROP TABLE IF EXISTS task_sources; DROP TABLE IF EXISTS steps; DROP TABLE IF EXISTS tasks;
  DROP TABLE IF EXISTS sources; DROP TABLE IF EXISTS exams;
  CREATE TABLE exams (
    id TEXT PRIMARY KEY, subject TEXT NOT NULL, year INTEGER NOT NULL, date TEXT NOT NULL,
    minutes INTEGER NOT NULL, points INTEGER NOT NULL, language TEXT NOT NULL, rules TEXT NOT NULL
  );
  CREATE TABLE sources (
    id TEXT PRIMARY KEY, exam_id TEXT NOT NULL REFERENCES exams(id), label TEXT NOT NULL,
    text TEXT, image TEXT, seen TEXT, origin TEXT
  );
  CREATE TABLE tasks (
    id TEXT PRIMARY KEY, exam_id TEXT NOT NULL REFERENCES exams(id), number INTEGER NOT NULL,
    topic TEXT NOT NULL, points INTEGER NOT NULL, text TEXT NOT NULL, answer TEXT NOT NULL,
    blanks TEXT, image TEXT, caption TEXT, seen TEXT, note TEXT, whole INTEGER NOT NULL, UNIQUE (exam_id, number)
  );
  CREATE INDEX tasks_topic ON tasks (topic);
  CREATE TABLE steps (
    task_id TEXT NOT NULL REFERENCES tasks(id), position INTEGER NOT NULL,
    points INTEGER NOT NULL, text TEXT NOT NULL, rule TEXT, PRIMARY KEY (task_id, position)
  );
  CREATE TABLE task_sources (
    task_id TEXT NOT NULL REFERENCES tasks(id), source_id TEXT NOT NULL REFERENCES sources(id),
    PRIMARY KEY (task_id, source_id)
  );
`);
const insert = (table: string, row: Record<string, string | number | null | undefined>) => {
  const keys = Object.keys(row);
  db.prepare(`INSERT INTO ${table} (${keys}) VALUES (${keys.map(() => "?")})`).run(...keys.map((k) => row[k] ?? null));
};
for (const { tasks, sources = [], rules, ...exam } of exams) {
  const exam_id = `${exam.subject}-${exam.year}`;
  insert("exams", { id: exam_id, ...exam, rules: JSON.stringify(rules) });
  for (const { from, ...x } of sources) insert("sources", { id: `${exam_id}-${x.label}`, exam_id, ...x, origin: from });
  for (const { steps, blanks, sources: labels = [], whole, ...t } of tasks) {
    const task_id = `${exam_id}-${t.number}`;
    insert("tasks", { id: task_id, exam_id, ...t, whole: whole ? 1 : 0, blanks: blanks && JSON.stringify(blanks) });
    steps.forEach((step, i) => insert("steps", { task_id, position: i + 1, ...step }));
    for (const l of labels) insert("task_sources", { task_id, source_id: `${exam_id}-${l}` });
  }
}
db.exec("COMMIT; PRAGMA foreign_keys = ON;");
const broken = db.prepare("PRAGMA foreign_key_check").all();
if (broken.length) throw new Error(JSON.stringify(broken));
const n = (t: string) => db.prepare(`SELECT count(*) AS n FROM ${t}`).get()!.n;
console.log(`${values.db}: ${n("exams")} exams, ${n("tasks")} tasks, ${n("steps")} steps, ${n("sources")} sources`);
