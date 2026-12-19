import Link from "next/link";
import { Plan } from "@/components/Plan";
import { EXAM_POINTS, FIRST_PLAN, OTHER_RISK, pointsWord, totalRisk } from "@/lib/plan";

export default function Result() {
  const risk = totalRisk(FIRST_PLAN);
  return (
    <>
      <header className="bar">
        <Link href="/" className="link">← На главную</Link>
        <span className="muted">Математика, 9 класс</span>
      </header>
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>Можешь потерять {risk} {pointsWord(risk)} из {EXAM_POINTS}</h1>
          <p className="muted">Если бы экзамен был сегодня. Прогноз по твоему пробнику.</p>
        </div>
        <Plan steps={FIRST_PLAN} other={OTHER_RISK} />
      </main>
    </>
  );
}
