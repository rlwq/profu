import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Plan } from "@/components/Plan";
import { getAttempt, getTasks, getTests } from "@/lib/db";
import { inPoints } from "@/lib/plan";
import { planOf } from "@/lib/progress";

export default async function AttemptPlan({ params }: PageProps<"/result/[id]/plan">) {
  const { id } = await params;
  const attempt = getAttempt(id);
  if (!attempt || attempt.parentId) notFound();
  if (attempt.answers.some((a) => !a.grade)) redirect(`/result/${id}`); // it is graded there

  const tasks = getTasks(attempt.examId);
  const total = tasks.reduce((n, t) => n + t.points, 0);
  const mock = tasks.map((t) => ({ topic: t.topic, points: t.points, got: attempt.answers.find((a) => a.number === t.number)!.grade!.points }));
  const steps = planOf(mock, getTests(id));
  const lost = steps.reduce((n, s) => n + s.risk, 0);
  return (
    <>
      <header className="bar">
        <Link href={`/result/${id}`} className="link">← К разбору</Link>
        <span className="muted">Математика, 9 класс</span>
      </header>
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{lost ? `Можешь потерять ${inPoints(lost)} из ${total}` : `Все ${total} баллов твои`}</h1>
          <p className="muted">Если бы экзамен был сегодня.{lost > 0 && " Нажми на тему, чтобы разобрать её."}</p>
        </div>
        {steps.length > 0 && <Plan steps={steps} href={null} attempt={id} />}
      </main>
    </>
  );
}
