import { getAttempt, getTasks, saveGrade } from "@/lib/db";
import { explainLost, gradeByModel } from "@/lib/grade";
import { ProviderError } from "@/lib/provider";

/** Grades one solution with the model and saves the result. */
export async function POST(request: Request, { params }: RouteContext<"/api/attempts/[id]/tasks/[number]">) {
  const { id, number } = await params;
  const attempt = getAttempt(id);
  const answer = attempt?.answers.find((a) => a.number === Number(number));
  const task = attempt && getTasks(attempt.examId).find((t) => t.number === Number(number));
  if (!answer || !task) return Response.json({ error: "Такого ответа нет." }, { status: 404 });
  if (answer.grade) return Response.json(answer.grade);

  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]);
    const model = process.env.GRADE_MODEL_NAME;
    const { grade: points, raw } = await gradeByModel(task, answer.solution, signal, model);
    if (points) {
      const grade = await explainLost(task, answer.solution, points, signal, model).catch((e) => {
        console.error("Explaining failed:", e);
        return points; // the comments from the first request are good enough
      });
      saveGrade(id, task.number, grade);
      return Response.json(grade);
    }
    console.error("Unreadable grade:", raw.slice(0, 1000));
    return Response.json({ error: "Модель ответила непонятно." }, { status: 502 });
  } catch (e) {
    if (e instanceof ProviderError) return Response.json({ error: e.message }, { status: e.status });
    console.error("Grading failed:", e);
    return Response.json({ error: "Модель не отвечает." }, { status: 502 });
  }
}
