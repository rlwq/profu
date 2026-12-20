import { notFound, redirect } from "next/navigation";
import { Bar } from "@/components/Bar";
import { Plan } from "@/components/Plan";
import { Shell } from "@/components/Shell";
import { getAttempt, getExam, getPlan } from "@/lib/db";
import { subjectOf } from "@/lib/subjects";

export default async function AttemptPlan({ params }: PageProps<"/result/[id]/plan">) {
  const { id } = await params;
  const attempt = getAttempt(id);
  if (!attempt || attempt.parentId) notFound();
  const plan = getPlan(id, attempt);
  if (!plan) redirect(`/result/${id}`); // it is graded there
  const { steps, lost, total } = plan;
  const { subject } = getExam(attempt.examId)!;
  return (
    <Shell subject={subjectOf(subject).id} at="progress">
      <Bar href={`/result/${id}`} back="Back to results" subject={subject} />
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{lost ? `You could lose ${lost} of ${total} points` : `All ${total} points are yours`}</h1>
          <p className="muted">{lost > 0 && "Tap a topic to work on it."}</p>
        </div>
        {steps.length > 0 && <Plan steps={steps} attempt={id} subject={subject} />}
      </main>
    </Shell>
  );
}
