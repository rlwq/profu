"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SubjectProgress } from "@/lib/db";
import { myAttempts } from "@/lib/mine";
import type { SubjectId } from "@/lib/subjects";
import { Plan } from "./Plan";

const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export function Progress({ subject }: { subject: SubjectId }) {
  const [all, setAll] = useState<Record<SubjectId, SubjectProgress>>();
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: myAttempts() }) })
      .then(async (res) => (res.ok ? setAll(await res.json()) : setError((await res.json()).error)))
      .catch(() => setError("Couldn’t load your progress. Refresh the page."));
  }, []);

  if (error) return <main className="page"><p role="alert" className="bad">{error}</p></main>;
  if (!all) return <main className="page"><p className="muted">Loading…</p></main>;
  const { plan, history, next } = all[subject];
  const exam = <Link href={`/exam?exam=${next}`} className="button" style={{ alignSelf: "flex-start" }}>{history.length ? "Take another mock exam" : "Take a mock exam"}</Link>;
  return (
    <main className="page">
      <div className="stack" style={{ gap: 8 }}>
        {plan ? (
          <>
            <h1>{plan.lost ? `You could lose ${plan.lost} of ${plan.total} points` : `All ${plan.total} points are yours`}</h1>
            {plan.before !== plan.lost && <p className="muted">Was {plan.before}</p>}
          </>
        ) : (
          <>
            <h1>{history.length ? "Not graded yet" : "No exams yet"}</h1>
            {history.length > 0 && <p className="muted">Open the exam below to finish grading.</p>}
          </>
        )}
      </div>
      {plan && plan.steps.length > 0 && <Plan steps={plan.steps} attempt={plan.id} subject={subject} />}
      {history.length > 0 && (
        <section className="stack" style={{ gap: 14 }}>
          <h2>History</h2>
          <ul className="done">
            {history.map((a) => (
              <li key={a.id}>
                <Link href={`/${a.topic ? "test" : "result"}/${a.id}`}>{a.topic ? `Test: ${a.topic}` : `${a.year} mock exam`}</Link>
                <span><span className="muted">{day(a.date)}</span> <span className="medium">{a.got === null ? "not graded" : `${a.got} of ${a.points}`}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {exam}
    </main>
  );
}
