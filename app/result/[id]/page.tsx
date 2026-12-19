import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AttemptResult } from "@/components/AttemptResult";
import { getAttempt, getResults } from "@/lib/db";

export default async function Result({ params }: PageProps<"/result/[id]">) {
  const { id } = await params;
  const attempt = getAttempt(id);
  if (!attempt) notFound();
  if (attempt.parentId) redirect(`/test/${id}`);
  return (
    <>
      <header className="bar">
        <Link href="/" className="link">← На главную</Link>
        <span className="muted">Математика, 9 класс</span>
      </header>
      <main className="page"><AttemptResult id={id} tasks={getResults(attempt)} plan={`/result/${id}/plan`} /></main>
    </>
  );
}
