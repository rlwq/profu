import Link from "next/link";
import { Rich } from "@/components/Rich";
import { TASKS } from "@/lib/exam";
import { EXAM_POINTS, pointsWord } from "@/lib/plan";

export default function Exam() {
  return (
    <>
      <header className="bar">
        <Link href="/" className="link">← К чату</Link>
        <span className="muted">Осталось 1 ч 12 мин</span>
      </header>
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>Пробный экзамен по математике</h1>
          <p className="muted">{TASKS.length} заданий, {EXAM_POINTS} баллов, 120 минут. Всё как на экзамене за 9 класс.</p>
        </div>
        <ol className="tasks">
          {TASKS.map((t, i) => (
            <li key={i} className="task">
              <div className="split muted"><span>Задание {i + 1}</span><span>{t.points} {pointsWord(t.points)}</span></div>
              <p><Rich>{t.text}</Rich></p>
              <input className="field" aria-label={`Ответ на задание ${i + 1}`} placeholder="Ответ" autoComplete="off" />
            </li>
          ))}
        </ol>
        <Link href="/result" className="button" style={{ alignSelf: "flex-start" }}>Завершить и узнать результат</Link>
      </main>
    </>
  );
}
