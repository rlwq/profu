import Link from "next/link";
import { subjectOf } from "@/lib/subjects";

export function Bar({ href, back, subject }: { href: string; back: string; subject: string }) {
  return (
    <div className="bar">
      <Link href={href} className="link">← {back}</Link>
      <span className="chip">{subjectOf(subject).name}, grade 9</span>
    </div>
  );
}
