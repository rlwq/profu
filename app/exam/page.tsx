import Link from "next/link";
import { connection } from "next/server";
import { ExamForm } from "@/components/ExamForm";
import { getTasks } from "@/lib/db";

const EXAM = "math-2026";

export default async function Exam() {
  await connection();
  // Only what the pupil may see: no answers, marking schemes or picture descriptions.
  const tasks = getTasks(EXAM).map(({ number, points, text, image, caption, blanks }) =>
    ({ number, points, text, image, caption, blanks: blanks?.map((b) => b.label) }));
  return (
    <>
      <header className="bar">
        <Link href="/" className="link">← К чату</Link>
        <span className="muted">Математика, 9 класс</span>
      </header>
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>Пробный экзамен по математике</h1>
          <p className="muted">{tasks.length} заданий, 50 баллов, 120 минут. Это экзамен 2026 года. Пиши решение по шагам: баллы дают и за них.</p>
        </div>
        <ExamForm exam={EXAM} tasks={tasks} />
      </main>
    </>
  );
}
