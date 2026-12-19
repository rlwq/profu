import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamForm } from "@/components/ExamForm";
import { getAttempt, nextTask } from "@/lib/db";

/** One task on a topic, taken from the exams of other years. */
export default async function Test({ searchParams }: PageProps<"/test">) {
  const { topic, attempt: id } = await searchParams;
  if (typeof topic !== "string" || typeof id !== "string") notFound();
  const attempt = getAttempt(id);
  if (!attempt || attempt.parentId) notFound();
  const found = nextTask(id, topic);
  const plan = `/result/${id}/plan`;
  return (
    <>
      <header className="bar">
        <Link href={`/?${new URLSearchParams({ topic, attempt: id })}`} className="link">← К теме</Link>
        <span className="muted">Математика, 9 класс</span>
      </header>
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{topic}</h1>
          <p className="muted">{found
            ? `Задача с экзамена ${found.year} года. Пиши решение по шагам: баллы дают и за них.`
            : "Задачи с прошлых экзаменов по этой теме закончились."}</p>
        </div>
        {found
          ? <ExamForm key={`${found.examId}-${found.task.number}`} exam={found.examId} tasks={[found.task]} parent={id} />
          : <Link href={plan} className="button" style={{ alignSelf: "flex-start" }}>К плану</Link>}
      </main>
    </>
  );
}
