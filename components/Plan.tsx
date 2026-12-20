import Link from "next/link";
import { inPoints, type Step } from "@/lib/plan";

export function Plan({ steps, attempt, subject }: { steps: Step[]; attempt: string; subject: string }) {
  const max = Math.max(...steps.map((s) => s.was ?? s.risk));
  // The area of the circle is proportional to the points, as the eye compares areas and not widths.
  const size = (risk: number) => Math.max(24, Math.round(56 * Math.sqrt(risk / max)));
  return (
    <ol className="plan">
      {steps.map((s, i) => (
        <li key={s.name} className={i === 0 ? "now" : undefined}>
          <Link href={`/?${new URLSearchParams({ subject, topic: s.name, attempt })}`}>
            <span className="rail"><b style={{ width: size(s.risk), height: size(s.risk), fontSize: size(s.risk) * 0.45 }}>{i + 1}</b></span>
            <span className="name">
              <span lang="ro">{s.name}</span>
              {s.was !== undefined && <span className="small muted">Was {inPoints(s.was)}, now {s.risk}</span>}
            </span>
            <span className="track"><span style={{ width: `${(s.risk / max) * 100}%` }} /></span>
            <span className="points">{inPoints(s.risk)}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
