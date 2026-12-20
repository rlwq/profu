import { getAttempt, getTasks, saveGrade } from "@/lib/db";
import { explainLost, gradeByModel, gradeMistakes } from "@/lib/grade";
import { ProviderError } from "@/lib/provider";

/** Grades one solution with the model and saves the result. */
export async function POST(request: Request, { params }: RouteContext<"/api/attempts/[id]/tasks/[number]">) {
  const { id, number } = await params;
  const attempt = getAttempt(id);
  const answer = attempt?.answers.find((a) => a.number === Number(number));
  const tasks = attempt ? getTasks(attempt.examId) : [];
  const task = tasks.find((t) => t.number === Number(number));
  if (!attempt || !answer || !task) return Response.json({ error: "There is no such answer." }, { status: 404 });
  if (answer.grade) return Response.json(answer.grade);

  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]);
    const model = process.env.GRADE_MODEL_NAME;
    const others = tasks.filter((t) => !t.whole);
    const share = attempt.answers.filter((a) => others.some((t) => t.number === a.number) && a.solution.trim()).length / others.length;
    const { grade: points, raw } = task.whole
      ? await gradeMistakes(task, answer.solution, share, signal, model)
      : await gradeByModel(task, answer.solution, signal, model);
    if (points) {
      const grade = task.whole ? points : await explainLost(task, answer.solution, points, signal, model).catch((e) => {
        console.error("Explaining failed:", e);
        return points; // the comments from the first request are good enough
      });
      saveGrade(id, task.number, grade);
      return Response.json(grade);
    }
    console.error("Unreadable grade:", raw.slice(0, 1000));
    return Response.json({ error: "The model gave an unreadable answer." }, { status: 502 });
  } catch (e) {
    if (e instanceof ProviderError) return Response.json({ error: e.message }, { status: e.status });
    console.error("Grading failed:", e);
    return Response.json({ error: "The model is not responding." }, { status: 502 });
  }
}
