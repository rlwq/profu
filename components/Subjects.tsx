import Link from "next/link";
import { SUBJECTS, type SubjectId } from "@/lib/subjects";
import { SubjectIcon } from "./Icons";

/** Switches the subject in place, or opens the same page for another one. */
export function Subjects({ subject, base, onSubject }: { subject: SubjectId; base?: string; onSubject?: (id: SubjectId) => void }) {
  return (
    <nav className="subjects" aria-label="Subject">
      {SUBJECTS.map((s) => {
        const on = s.id === subject;
        const look = { className: on ? "subject on" : "subject", "data-subject": s.id, children: <><SubjectIcon id={s.id} />{s.name}</> };
        return onSubject
          ? <button key={s.id} {...look} aria-pressed={on} onClick={() => onSubject(s.id)} />
          : <Link key={s.id} {...look} href={`${base}?subject=${s.id}`} aria-current={on || undefined} />;
      })}
    </nav>
  );
}
