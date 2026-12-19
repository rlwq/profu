import Link from "next/link";
import { inPoints, type Step } from "@/lib/plan";

export function Plan({ steps, other = 0, started, href = "/chat", attempt }: { steps: Step[]; other?: number; started?: boolean; href?: string | null; attempt?: string }) {
  const max = Math.max(...steps.map((s) => s.was ?? s.risk));
  // The area of the circle is proportional to the points, as the eye compares areas and not widths.
  const size = (risk: number) => Math.max(24, Math.round(56 * Math.sqrt(risk / max)));
  return (
    <section className="stack" style={{ gap: 12 }}>
      <ol className="plan">
        {steps.map((s, i) => (
          <li key={s.name} className={i === 0 ? "now" : undefined}>
            <Link href={`/?${new URLSearchParams({ topic: s.name, ...(attempt && { attempt }) })}`}>
              <span className="rail"><b style={{ width: size(s.risk), height: size(s.risk), fontSize: size(s.risk) * 0.45 }}>{i + 1}</b></span>
              <span className="name">
                {s.name}
                {s.was !== undefined && <span className="small muted">Было {inPoints(s.was)}, стало {inPoints(s.risk)}</span>}
                {s.note && <span className="small muted">{s.note}</span>}
              </span>
              {s.risk > 0 ? (
                <>
                  <span className="track"><span style={{ width: `${(s.risk / max) * 100}%` }} /></span>
                  <span className="points">{inPoints(s.risk)}</span>
                </>
              ) : (
                <span className="points muted">не проверено</span>
              )}
            </Link>
          </li>
        ))}
      </ol>
      {other > 0 && <p className="small muted">Ещё {inPoints(other)} можно потерять на мелких ошибках в остальных темах.</p>}
      {href && <Link href={href} className="button compact" style={{ alignSelf: "flex-start" }}>{started ? "Продолжить" : "Начать"}</Link>}
    </section>
  );
}
