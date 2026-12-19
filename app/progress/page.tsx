import Link from "next/link";
import { AccountMenu } from "@/components/AccountMenu";
import { Plan } from "@/components/Plan";
import { Top } from "@/components/Top";
import { CURRENT_PLAN, EXAM_POINTS, FIRST_PLAN, OTHER_RISK, pointsWord, totalRisk } from "@/lib/plan";

export default function Progress() {
  const risk = totalRisk(CURRENT_PLAN), before = totalRisk(FIRST_PLAN);
  return (
    <>
      <Top subject="math"><AccountMenu name="Алина" /></Top>
      <main className="page">
        <div className="stack" style={{ gap: 8 }}>
          <h1>Можешь потерять {risk} {pointsWord(risk)} из {EXAM_POINTS}</h1>
          <p className="muted">Экзамен 7 июня. После пробника было {before}.</p>
        </div>
        <Plan steps={CURRENT_PLAN} other={OTHER_RISK} started />
        <section className="stack" style={{ gap: 14 }}>
          <h2>Что уже сделано</h2>
          <ul className="done">
            <li><span>Разбор: задачи на системы уравнений</span><span className="medium">риск {before} → {risk}</span></li>
            <li><span>Первый пробник по математике</span><span className="medium">риск {before} {pointsWord(before)}</span></li>
          </ul>
          <Link href="/exam" className="button light" style={{ alignSelf: "flex-start", marginTop: 8 }}>Сдать новый пробник</Link>
        </section>
      </main>
    </>
  );
}
