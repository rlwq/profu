import Link from "next/link";
import { notFound } from "next/navigation";
import { Bar } from "@/components/Bar";
import { ExamForm } from "@/components/ExamForm";
import { getAttempt, getExam, nextTask } from "@/lib/db";
import { subjectOf } from "@/lib/subjects";

/** One task on a topic, taken from the exams of other years. */
export default async function Test({ searchParams }: PageProps<"/test">) {
  const { topic, attempt: id } = await searchParams;
  if (typeof topic !== "string" || typeof id !== "string") notFound();
  const attempt = getAttempt(id);
  if (!attempt || attempt.parentId) notFound();
  const { subject, language } = getExam(attempt.examId)!;
  const { how, field } = subjectOf(subject);
  const found = nextTask(id, topic);
  return (
    <>
      <Bar href={`/?${new URLSearchParams({ subject, topic, attempt: id })}`} back="К теме" subject={subject} />
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{topic}</h1>
          <p className="muted">{found ? `Задание с экзамена ${found.year} года. ${how}` : "Заданий с прошлых экзаменов по этой теме больше нет."}</p>
        </div>
        {found
          ? <ExamForm key={`${found.examId}-${found.task.number}`} exam={found.examId} tasks={[found.task]} parent={id} field={field} language={language} />
          : <Link href={`/result/${id}/plan`} className="button" style={{ alignSelf: "flex-start" }}>К плану</Link>}
      </main>
    </>
  );
}
