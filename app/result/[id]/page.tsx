import { notFound, redirect } from "next/navigation";
import { AttemptResult } from "@/components/AttemptResult";
import { Bar } from "@/components/Bar";
import { Shell } from "@/components/Shell";
import { getAttempt, getExam, getResults } from "@/lib/db";
import { subjectOf } from "@/lib/subjects";

export default async function Result({ params }: PageProps<"/result/[id]">) {
  const { id } = await params;
  const attempt = getAttempt(id);
  if (!attempt) notFound();
  if (attempt.parentId) redirect(`/test/${id}`);
  const { subject } = getExam(attempt.examId)!;
  return (
    <Shell subject={subjectOf(subject).id}>
      <Bar href={`/?subject=${subject}`} back="Home" subject={subject} />
      <main className="page"><AttemptResult id={id} tasks={getResults(attempt)} plan={`/result/${id}/plan`} /></main>
    </Shell>
  );
}
