// node --env-file=.env.local evals/run.mjs model-a model-b
// Shows whether a model finds the pupil's mistake. Answers are saved to evals/out for reading by a person.
import { mkdir, writeFile } from "node:fs/promises";
import { MATH, ROMANIAN } from "./cases.mjs";

const { MODEL_BASE_URL, MODEL_API_KEY, MODEL_NAME } = process.env;
const models = process.argv.slice(2).length ? process.argv.slice(2) : [MODEL_NAME];

const mathPrompt = (c) => `Проверь решение ученика 9 класса. Ошибка может быть, а может и не быть.

Задача: ${c.task}
Решение:
${c.lines.map((l, i) => `${i + 1}) ${l}`).join("\n")}

Проверь каждую строку по порядку. В конце напиши отдельной строкой:
ИТОГ: номер первой неверной строки, или 0, если всё верно. Затем одним предложением, в чём ошибка.`;

const romanianPrompt = (c) => `Проверь румынское предложение, которое написал ученик. Ошибка может быть, а может и не быть.

Предложение: ${c.text}

Объясни по-русски правило. В конце напиши отдельной строкой:
ИТОГ: предложение в правильном виде. Если ошибок нет, повтори его без изменений.`;

async function ask(model, content) {
  for (let attempt = 0; ; attempt++) {
    const started = Date.now();
    const res = await fetch(`${MODEL_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${MODEL_API_KEY}`, "User-Agent": "Profu/0.1" },
      body: JSON.stringify({ model, temperature: 0, max_tokens: 1500, messages: [{ role: "user", content }] }),
      signal: AbortSignal.timeout(180_000),
    }).catch((e) => ({ ok: false, status: e.name, text: async () => "" }));
    if (res.ok) {
      const { choices, usage } = await res.json();
      return { text: choices[0].message.content ?? "", cut: choices[0].finish_reason === "length", seconds: (Date.now() - started) / 1000, usage };
    }
    if (attempt === 2) throw new Error(`${model}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
}

const verdict = (text) => [...text.matchAll(/ИТОГ\W*([^\n]+)/gi)].at(-1)?.[1]?.trim() ?? "";
const plain = (s) => s.toLowerCase().normalize("NFC").replace(/[^\p{L} ]/gu, "").replace(/\s+/g, " ").trim();

async function run(model) {
  const jobs = [
    ...MATH.map((c) => ({ kind: "math", name: c.id, want: String(c.bad), wrong: c.bad > 0, prompt: mathPrompt(c), why: c.why, ok: (v) => v.match(/\d+/)?.[0] === String(c.bad) })),
    ...ROMANIAN.map((c) => ({ kind: "romanian", name: c.text, want: c.fix ?? c.text, wrong: !!c.fix, prompt: romanianPrompt(c), ok: (v) => plain(v).startsWith(plain(c.fix ?? c.text)) })),
  ];
  const results = Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < jobs.length) {
      const i = next++, { ok, prompt, ...job } = jobs[i];
      const a = await ask(model, prompt);
      const v = verdict(a.text);
      results[i] = { ...job, pass: ok(v), verdict: v, ...a };
    }
  }));
  return results;
}

await mkdir("evals/out", { recursive: true });
const all = await Promise.allSettled(models.map(run));
for (const [i, r] of all.entries()) {
  console.log(`\n===== ${models[i]}`);
  if (r.status === "rejected") { console.log("failed:", r.reason.message); process.exitCode = 1; continue; }
  await writeFile(`evals/out/${models[i].replaceAll("/", "_")}.json`, JSON.stringify(r.value, null, 2));
  for (const kind of ["math", "romanian"]) for (const wrong of [true, false]) {
    const set = r.value.filter((x) => x.kind === kind && x.wrong === wrong);
    console.log(`${kind}, ${wrong ? "with a mistake" : "correct"}: ${set.filter((x) => x.pass).length}/${set.length}`);
  }
  const t = r.value.map((x) => x.seconds).sort((a, b) => a - b);
  console.log(`median ${t[t.length >> 1].toFixed(1)} s`);
  for (const x of r.value) console.log(`${x.pass ? "+" : "-"} ${x.name} | want ${x.want} | ${x.cut ? "CUT " : ""}${x.verdict.slice(0, 220) || "(no verdict) " + x.text.slice(-160).replaceAll("\n", " ")}`);
}
