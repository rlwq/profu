import { notFound } from "next/navigation";
import { AttemptResult } from "@/components/AttemptResult";
import { Bar } from "@/components/Bar";
import { Shell } from "@/components/Shell";
import { getAttempt, getExam, getResults, hasMoreTasks } from "@/lib/db";
import { subjectOf } from "@/lib/subjects";

export default async function TestResult({ params }: PageProps<"/test/[id]">) {
  const { id } = await params;
  const test = getAttempt(id);
  if (!test?.parentId) notFound();
  const tasks = getResults(test);
  const { topic } = tasks[0];
  const plan = `/result/${test.parentId}/plan`;
  const more = hasMoreTasks(test.parentId, topic, test) ? `/test?${new URLSearchParams({ topic, attempt: test.parentId })}` : undefined;
  return (
    <Shell subject={subjectOf(getExam(test.examId)!.subject).id}>
      <Bar href={plan} back="Back to plan" subject={getExam(test.examId)!.subject} />
      <main className="page"><AttemptResult id={id} tasks={tasks} plan={plan} test={{ more }} /></main>
    </Shell>
  );
}
