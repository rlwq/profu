"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { pointsWord } from "@/lib/plan";
import { Rich } from "./Rich";

type Task = { number: number; points: number; text: string; image: string | null; caption: string | null; blanks?: string[] };
type Answers = Record<number, string[]>;

/** A whole mock exam, or one task of a test on a topic when there is a parent. */
export function ExamForm({ exam, tasks, parent }: { exam: string; tasks: Task[]; parent?: string }) {
  const key = parent ? `draft-${exam}-${tasks[0].number}` : `draft-${exam}`;
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // The draft lives in this browser, so a closed tab does not lose two hours of work.
  useEffect(() => {
    try {
      setAnswers(JSON.parse(localStorage.getItem(key) ?? "{}"));
    } catch {}
  }, [key]);

  function put(number: number, i: number, value: string) {
    const parts = [...(answers[number] ?? [])];
    parts[i] = value;
    const next = { ...answers, [number]: Array.from(parts, (p) => p ?? "") };
    setAnswers(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exam, answers, ...(parent && { parent, number: tasks[0].number }) }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      try {
        localStorage.removeItem(key);
      } catch {}
      router.push(`/${parent ? "test" : "result"}/${body.id}`);
    } catch (e) {
      setError((e as Error).message || "Не получилось отправить.");
      setSending(false);
    }
  }

  const empty = tasks.filter((t) => !answers[t.number]?.some((p) => p.trim())).length;
  return (
    <form onSubmit={submit} className="stack" style={{ gap: 36 }}>
      <ol className="tasks">
        {tasks.map((t) => (
          <li key={t.number} className="task">
            <div className="split muted"><span>Задание {t.number}</span><span>{t.points} {pointsWord(t.points)}</span></div>
            <p><Rich>{t.text}</Rich></p>
            {t.image && <img src={`/tasks/${t.image}`} alt={t.caption ?? `Рисунок к заданию ${t.number}`} className="figure" />}
            {t.blanks ? (
              <div className="blanks">
                {t.blanks.map((label, i) => (
                  <label key={label}>
                    <Rich>{label}</Rich>
                    <input className="field" value={answers[t.number]?.[i] ?? ""} onChange={(e) => put(t.number, i, e.target.value)} maxLength={40} autoComplete="off" />
                  </label>
                ))}
              </div>
            ) : (
              <textarea className="field" rows={5} value={answers[t.number]?.[0] ?? ""} onChange={(e) => put(t.number, 0, e.target.value)} maxLength={4000}
                aria-label={`Решение задания ${t.number}`} placeholder="Решение, каждый шаг с новой строки, в конце ответ" />
            )}
          </li>
        ))}
      </ol>
      <div className="stack" style={{ gap: 10, alignItems: "flex-start" }}>
        {!parent && empty > 0 && <p className="small muted">Без ответа: {empty} из {tasks.length}. За них будет 0 баллов.</p>}
        <button className="button" disabled={sending || empty === tasks.length}>{sending ? "Отправляю…" : parent ? "Проверить" : "Завершить и узнать результат"}</button>
        {error && <p role="alert" className="bad">{error}</p>}
      </div>
    </form>
  );
}
