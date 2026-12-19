import { notFound } from "next/navigation";
import { AttemptResult } from "@/components/AttemptResult";
import { Bar } from "@/components/Bar";
import { getAttempt, getExam, getResults, hasMoreTasks } from "@/lib/db";

export default async function TestResult({ params }: PageProps<"/test/[id]">) {
  const { id } = await params;
  const test = getAttempt(id);
  if (!test?.parentId) notFound();
  const tasks = getResults(test);
  const { topic } = tasks[0];
  const plan = `/result/${test.parentId}/plan`;
  const more = hasMoreTasks(test.parentId, topic, test) ? `/test?${new URLSearchParams({ topic, attempt: test.parentId })}` : undefined;
  return (
    <>
      <Bar href={plan} back="К плану" subject={getExam(test.examId)!.subject} />
      <main className="page"><AttemptResult id={id} tasks={tasks} plan={plan} test={{ more }} /></main>
    </>
  );
}
