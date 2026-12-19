import Link from "next/link";
import { subjectOf } from "@/lib/subjects";

export function Bar({ href, back, subject }: { href: string; back: string; subject: string }) {
  return (
    <header className="bar">
      <Link href={href} className="link">← {back}</Link>
      <span className="muted">{subjectOf(subject).name}, 9 класс</span>
    </header>
  );
}
