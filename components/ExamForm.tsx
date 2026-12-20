"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PupilTask } from "@/lib/db";
import { rememberAttempt } from "@/lib/mine";
import { pointsWord } from "@/lib/plan";
import { Rich } from "./Rich";
import { Sources } from "./Sources";

type Answers = Record<number, string[]>;

/** A whole mock exam, or one task of a test on a topic when there is a parent. */
export function ExamForm({ exam, tasks, parent, field, language }: { exam: string; tasks: PupilTask[]; parent?: string; field: string; language: string }) {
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
      rememberAttempt(body.id);
      router.push(`/${parent ? "test" : "result"}/${body.id}`);
    } catch (e) {
      setError((e as Error).message || "Couldn’t send your answers.");
      setSending(false);
    }
  }

  const own = tasks.filter((t) => !t.whole);
  const empty = own.filter((t) => !answers[t.number]?.some((p) => p.trim())).length;
  return (
    <form onSubmit={submit} className="stack" style={{ gap: 36 }}>
      <ol className="tasks">
        {tasks.map((t, i) => (
          <li key={t.number} className="task" lang={language}>
            {/* Every source stands before the first task that needs it. */}
            <Sources sources={t.sources.filter((s) => !tasks.slice(0, i).some((b) => b.sources.some((x) => x.label === s.label)))} />
            <div className="split muted" lang="en"><span className="number">Task {t.number}</span><span>{t.points} {pointsWord(t.points)}</span></div>
            <p><Rich>{t.text}</Rich></p>
            {t.image && <img src={`/tasks/${t.image}`} alt={t.caption ?? `Picture for task ${t.number}`} className="figure" />}
            {t.whole ? (
              <p className="muted" lang="en">Nothing to write: mistakes are counted in all your answers.</p>
            ) : t.blanks ? (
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
                aria-label={`Answer to task ${t.number}`} placeholder={field} />
            )}
          </li>
        ))}
      </ol>
      <div className="stack" style={{ gap: 10, alignItems: "flex-start" }}>
        {!parent && empty > 0 && <p className="small muted">No answer: {empty} of {own.length}. That’s 0 points for them.</p>}
        <button className="button" disabled={sending || empty === own.length}>{sending ? "Sending…" : parent ? "Check" : "Finish and see the result"}</button>
        {error && <p role="alert" className="bad">{error}</p>}
      </div>
    </form>
  );
}
