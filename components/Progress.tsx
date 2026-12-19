"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SubjectProgress } from "@/lib/db";
import { myAttempts } from "@/lib/mine";
import { inPoints } from "@/lib/plan";
import { subjectOf, type SubjectId } from "@/lib/subjects";
import { Plan } from "./Plan";

const day = (date: string) => new Date(date).toLocaleDateString("ru", { day: "numeric", month: "long" });

export function Progress({ subject }: { subject: SubjectId }) {
  const [all, setAll] = useState<Record<SubjectId, SubjectProgress>>();
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: myAttempts() }) })
      .then(async (res) => (res.ok ? setAll(await res.json()) : setError((await res.json()).error)))
      .catch(() => setError("Не получилось загрузить прогресс. Обнови страницу."));
  }, []);

  if (error) return <main className="page"><p role="alert" className="bad">{error}</p></main>;
  if (!all) return <main className="page"><p className="muted">Загружаю…</p></main>;
  const { plan, history, next } = all[subject];
  const exam = <Link href={`/exam?exam=${next}`} className="button" style={{ alignSelf: "flex-start" }}>{history.length ? "Сдать новый пробник" : "Сдать пробник"}</Link>;
  return (
    <main className="page">
      <div className="stack" style={{ gap: 8 }}>
        {plan ? (
          <>
            <h1>{plan.lost ? `Можешь потерять ${inPoints(plan.lost)} из ${plan.total}` : `Все ${plan.total} баллов твои`}</h1>
            {plan.before !== plan.lost && <p className="muted">После пробника было {String(plan.before).replace(".", ",")}.</p>}
          </>
        ) : (
          <>
            <h1>{history.length ? "Пробник ещё не проверен" : "Здесь пока пусто"}</h1>
            <p className="muted">{history.length ? "Открой его ниже, и проверка продолжится." : `Реши пробник по ${subjectOf(subject).by}, и здесь появится план.`}</p>
          </>
        )}
      </div>
      {plan && plan.steps.length > 0 && <Plan steps={plan.steps} attempt={plan.id} subject={subject} />}
      {history.length > 0 && (
        <section className="stack" style={{ gap: 14 }}>
          <h2>Что уже сделано</h2>
          <ul className="done">
            {history.map((a) => (
              <li key={a.id}>
                <Link href={`/${a.topic ? "test" : "result"}/${a.id}`}>{a.topic ? `Тест: ${a.topic}` : `Пробник ${a.year} года`}</Link>
                <span><span className="muted">{day(a.date)}</span> <span className="medium">{a.got === null ? "не проверен" : `${a.got} из ${a.points}`}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {exam}
      <p className="small muted">Прогресс помнит только этот браузер.</p>
    </main>
  );
}
