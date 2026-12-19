import type { Note } from "./books";
import type { SubjectId } from "./subjects";

/** Finds textbook pages for a question. Throws a message for the pupil. */
export async function findInBooks(subject: SubjectId, question: string): Promise<Note[]> {
  const res = await fetch("/api/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subject, question }),
  }).catch(() => undefined);
  const body = await res?.json().catch(() => null);
  if (!res?.ok || !body) throw new Error(body?.error ?? "Не получилось поискать в учебнике. Попробуй ещё раз.");
  return body;
}
