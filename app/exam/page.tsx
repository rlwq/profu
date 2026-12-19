import { notFound } from "next/navigation";
import { Bar } from "@/components/Bar";
import { ExamForm } from "@/components/ExamForm";
import { forPupil, getExam, getExams, getTasks } from "@/lib/db";
import { inPoints } from "@/lib/plan";
import { subjectOf } from "@/lib/subjects";

/** The newest exam in the subject, or the one named in the address. */
export default async function ExamPage({ searchParams }: PageProps<"/exam">) {
  const { subject, exam: id } = await searchParams;
  const exam = getExam(typeof id === "string" ? id : getExams(subjectOf(subject).id)[0]);
  if (!exam) notFound();
  const tasks = getTasks(exam.id).map(forPupil);
  const { by, how, field } = subjectOf(exam.subject);
  return (
    <>
      <Bar href={`/?subject=${exam.subject}`} back="К чату" subject={exam.subject} />
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>Пробный экзамен по {by}</h1>
          <p className="muted">{tasks.length} заданий, {inPoints(exam.points)}, {exam.minutes} минут. Это экзамен {exam.year} года. {how}</p>
        </div>
        <ExamForm key={exam.id} exam={exam.id} tasks={tasks} field={field} language={exam.language} />
      </main>
    </>
  );
}
