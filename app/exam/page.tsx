import { notFound } from "next/navigation";
import { Bar } from "@/components/Bar";
import { ExamForm } from "@/components/ExamForm";
import { Shell } from "@/components/Shell";
import { forPupil, getExam, getExams, getTasks } from "@/lib/db";
import { inPoints } from "@/lib/plan";
import { subjectOf } from "@/lib/subjects";

/** The newest exam in the subject, or the one named in the address. */
export default async function ExamPage({ searchParams }: PageProps<"/exam">) {
  const { subject, exam: id } = await searchParams;
  const exam = getExam(typeof id === "string" ? id : getExams(subjectOf(subject).id)[0]);
  if (!exam) notFound();
  const tasks = getTasks(exam.id).map(forPupil);
  const { name, field } = subjectOf(exam.subject);
  return (
    <Shell subject={subjectOf(exam.subject).id} at="exam">
      <Bar href={`/?subject=${exam.subject}`} back="Home" subject={exam.subject} />
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{name} exam {exam.year}</h1>
          <p className="muted">{tasks.length} tasks, {inPoints(exam.points)}, {exam.minutes} minutes</p>
        </div>
        <ExamForm key={exam.id} exam={exam.id} tasks={tasks} field={field} language={exam.language} />
      </main>
    </Shell>
  );
}
