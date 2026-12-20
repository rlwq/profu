import Link from "next/link";
import type { SubjectId } from "@/lib/subjects";
import { Logo, NavIcon } from "./Icons";

const PLACES = [
  { id: "home", name: "Home", path: "/" },
  { id: "exam", name: "Mock exam", path: "/exam" },
  { id: "progress", name: "My progress", path: "/progress" },
] as const;

/** The menu around every page. The subject sets the colours inside. */
export function Shell({ subject, at, children }: { subject: SubjectId; at?: (typeof PLACES)[number]["id"]; children: React.ReactNode }) {
  return (
    <div className="shell" data-subject={subject}>
      <header className="side">
        <Link href="/" className="brand"><Logo />Profu</Link>
        <nav aria-label="Sections">
          {PLACES.map((p) => (
            <Link key={p.id} href={`${p.path}?subject=${subject}`} className={p.id === at ? "place on" : "place"} aria-current={p.id === at ? "page" : undefined}>
              <NavIcon name={p.id} /><span>{p.name}</span>
            </Link>
          ))}
        </nav>
      </header>
      <div className="content">{children}</div>
    </div>
  );
}
