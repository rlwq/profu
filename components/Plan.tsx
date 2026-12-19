import Link from "next/link";
import { pointsWord, type Step } from "@/lib/plan";

export function Plan({ steps, other, started }: { steps: Step[]; other: number; started?: boolean }) {
  const max = Math.max(...steps.map((s) => s.was ?? s.risk));
  return (
    <section className="stack" style={{ gap: 20 }}>
      <div className="stack" style={{ gap: 4 }}>
        <h2>Где их можно потерять</h2>
        <p className="muted">Чем длиннее полоса, тем больше баллов под угрозой. Иди сверху вниз.</p>
      </div>
      <ol className="plan">
        {steps.map((s, i) => {
          const row = (
            <div className="row">
              <span>
                {i === 0 && <span className="small muted">{started ? "Продолжи" : "Начни с этого"}</span>}
                <span className="name medium">{s.name}</span>
                {s.was !== undefined && <span className="small muted">Было {s.was}, стало {s.risk}</span>}
                {s.note && <span className="small muted">{s.note}</span>}
              </span>
              {s.risk > 0 ? (
                <>
                  <span><span className="risk" style={{ width: `${(s.risk / max) * 100}%` }} /></span>
                  <span className="points">до <b>{s.risk}</b> {s.risk === 1 ? "балла" : "баллов"}</span>
                </>
              ) : (
                <span className="small muted">не проверено</span>
              )}
            </div>
          );
          return (
            <li key={s.name} className={i === 0 ? "now" : undefined}>
              <span className="rail"><b>{i + 1}</b></span>
              <div className="step">
                {i === 0 ? (
                  <div className="focus">
                    {row}
                    <Link href="/chat" className="button compact">{started ? "Продолжить" : "Начать"}</Link>
                  </div>
                ) : row}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="after small muted">Ещё {other} {pointsWord(other)} можно потерять на мелких ошибках в остальных темах.</p>
    </section>
  );
}
