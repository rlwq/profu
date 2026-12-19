import { notFound, redirect } from "next/navigation";
import { AttemptResult } from "@/components/AttemptResult";
import { Bar } from "@/components/Bar";
import { getAttempt, getExam, getResults } from "@/lib/db";

export default async function Result({ params }: PageProps<"/result/[id]">) {
  const { id } = await params;
  const attempt = getAttempt(id);
  if (!attempt) notFound();
  if (attempt.parentId) redirect(`/test/${id}`);
  const { subject } = getExam(attempt.examId)!;
  return (
    <>
      <Bar href={`/?subject=${subject}`} back="На главную" subject={subject} />
      <main className="page"><AttemptResult id={id} tasks={getResults(attempt)} plan={`/result/${id}/plan`} /></main>
    </>
  );
}
