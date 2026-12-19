import Link from "next/link";
import { notFound } from "next/navigation";
import { AttemptResult } from "@/components/AttemptResult";
import { getAttempt, getResults, hasMoreTasks } from "@/lib/db";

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
      <header className="bar">
        <Link href={plan} className="link">← К плану</Link>
        <span className="muted">Математика, 9 класс</span>
      </header>
      <main className="page"><AttemptResult id={id} tasks={tasks} plan={plan} test={{ more }} /></main>
    </>
  );
}
