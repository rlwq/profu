import Link from "next/link";
import { SUBJECTS, type SubjectId } from "@/lib/subjects";

type Props = { subject?: SubjectId; onSubject?: (id: SubjectId) => void; children?: React.ReactNode };

export function Top({ subject, onSubject, children }: Props) {
  return (
    <header className="top">
      <div>
        <Link href="/" className="link brand">Profu</Link>
      </div>
      {subject && (
        <nav className="tabs" aria-label="Предмет">
          {SUBJECTS.map((s) =>
            onSubject ? (
              <button key={s.id} className={s.id === subject ? "tab on" : "tab"} aria-pressed={s.id === subject} onClick={() => onSubject(s.id)}>
                {s.name}
              </button>
            ) : (
              <Link key={s.id} href={`/?subject=${s.id}`} className={s.id === subject ? "tab on" : "tab"} aria-current={s.id === subject || undefined}>
                {s.name}
              </Link>
            ),
          )}
        </nav>
      )}
      {children && <div className="action">{children}</div>}
    </header>
  );
}
