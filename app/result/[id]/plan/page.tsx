import { notFound, redirect } from "next/navigation";
import { Bar } from "@/components/Bar";
import { Plan } from "@/components/Plan";
import { getAttempt, getExam, getPlan } from "@/lib/db";
import { inPoints } from "@/lib/plan";

export default async function AttemptPlan({ params }: PageProps<"/result/[id]/plan">) {
  const { id } = await params;
  const attempt = getAttempt(id);
  if (!attempt || attempt.parentId) notFound();
  const plan = getPlan(id, attempt);
  if (!plan) redirect(`/result/${id}`); // it is graded there
  const { steps, lost, total } = plan;
  const { subject } = getExam(attempt.examId)!;
  return (
    <>
      <Bar href={`/result/${id}`} back="К разбору" subject={subject} />
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{lost ? `Можешь потерять ${inPoints(lost)} из ${total}` : `Все ${total} баллов твои`}</h1>
          <p className="muted">Если бы экзамен был сегодня.{lost > 0 && " Нажми на тему, чтобы разобрать её."}</p>
        </div>
        {steps.length > 0 && <Plan steps={steps} attempt={id} subject={subject} />}
      </main>
    </>
  );
}
