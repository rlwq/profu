"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Grade, StepResult } from "@/lib/grade";
import { pointsWord } from "@/lib/plan";
import { Rich } from "./Rich";

type Task = { number: number; topic: string; points: number; text: string; image: string | null; caption: string | null; blanks?: string[]; whole: boolean; solution: string; grade?: Grade; error?: string };

const AT_ONCE = 3;

/** Every step of the marking scheme in its order. Only lost points need a reason. */
function Steps({ steps, explain }: { steps: StepResult[]; explain: boolean }) {
  return (
    <ul className="barem">
      {steps.map((s, i) => (
        <li key={i}>
          <b className={s.points === s.max ? "good" : "bad"}>{s.points} из {s.max}</b>
          <span><Rich>{s.text}</Rich>{explain && s.points < s.max && s.why && <span className="why muted"><Rich>{s.why}</Rich></span>}</span>
        </li>
      ))}
    </ul>
  );
}

/** The result of a mock exam, or of a test on one topic. */
export function AttemptResult({ id, tasks: initial, plan, test }: { id: string; tasks: Task[]; plan: string; test?: { more?: string } }) {
  const [tasks, setTasks] = useState(initial);
  const started = useRef(false);

  const grade = useCallback(async (numbers: number[]) => {
    const update = (number: number, change: Partial<Task>) => setTasks((all) => all.map((t) => (t.number === number ? { ...t, ...change } : t)));
    const queue = [...numbers];
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      for (let number = queue.shift(); number !== undefined; number = queue.shift()) {
        update(number, { error: undefined });
        try {
          const res = await fetch(`/api/attempts/${id}/tasks/${number}`, { method: "POST" });
          const body = await res.json();
          update(number, res.ok ? { grade: body } : { error: body.error });
        } catch {
          update(number, { error: "Нет связи с сервером." });
        }
      }
    }));
  }, [id]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    grade(initial.filter((t) => !t.grade).map((t) => t.number));
  }, [grade, initial]);

  const total = tasks.reduce((n, t) => n + t.points, 0);
  const left = tasks.filter((t) => !t.grade && !t.error).length;
  const failed = tasks.filter((t) => t.error);
  const lost = tasks.reduce((n, t) => n + (t.grade ? t.points - t.grade.points : 0), 0);
  const done = left === 0 && failed.length === 0;

  return (
    <>
      <div className="stack" style={{ gap: 8 }} aria-live="polite">
        {left > 0 ? (
          <>
            <h1>{test ? "Проверяю решение" : "Проверяю решения"}</h1>
            <p className="muted">{!test && `Готово ${tasks.length - left} из ${tasks.length}. `}Обычно это меньше минуты.</p>
          </>
        ) : failed.length > 0 ? (
          <>
            <h1>{test ? "Не получилось проверить" : "Проверил не всё"}</h1>
            <p className="muted">{test ? "Твоё решение сохранено." : `Не получилось проверить задания: ${failed.map((t) => t.number).join(", ")}.`}</p>
            <button className="button compact" style={{ alignSelf: "flex-start", marginTop: 8 }} onClick={() => grade(failed.map((t) => t.number))}>Проверить ещё раз</button>
          </>
        ) : (
          <>
            <h1>{total - lost} {pointsWord(total - lost)} из {total}</h1>
            <p className="muted">{test ? "План уже пересчитан." : "Разбор твоего пробника."}{tasks.some((t) => !t.blanks) && " Решения проверяла модель, она может ошибаться."}</p>
          </>
        )}
      </div>
      <section className="stack" style={{ gap: 14 }}>
        {tasks.map((t) => (
          <article key={t.number} className="gap">
            <h2 className="split task-title">
              <span>{!test && <b className="strong">Задание {t.number}. </b>}{t.topic}</span>
              <span className={`medium ${t.grade ? (t.grade.points === t.points ? "good" : "bad") : "muted"}`}>
                {t.grade ? `${t.grade.points} из ${t.points}` : t.error ? "не проверено" : "проверяю…"}
              </span>
            </h2>
            <p><Rich>{t.text}</Rich></p>
            {test && t.image && <img src={`/tasks/${t.image}`} alt={t.caption ?? "Рисунок к задаче"} className="figure" />}
            {t.whole ? null : t.blanks
              ? <p className="answer">{t.blanks.map((label, i) => <span key={label}><Rich>{label}</Rich>: {t.solution.split("\n")[i] || "нет ответа"}</span>)}</p>
              : <p className="answer">{t.solution || "Нет решения"}</p>}
            {t.error && <p className="bad">{t.error}</p>}
            {t.grade && <Steps steps={t.grade.steps} explain={t.solution.trim() !== ""} />}
          </article>
        ))}
      </section>
      {done && (
        <div className="options">
          <Link href={plan} className="button">{test ? "К плану" : "Дальше: мой план"}</Link>
          {test?.more && <Link href={test.more} className="button light">Ещё задача</Link>}
        </div>
      )}
    </>
  );
}
