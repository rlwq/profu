import type { Note } from "./books";

export type Mode = "rom" | "hist" | "lesson";
export type Message = { role: "user" | "assistant"; content: string };

/** Finds textbook pages for a question about math. Throws a message for the pupil. */
export async function findInBooks(question: string): Promise<Note[]> {
  const res = await fetch("/api/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  }).catch(() => undefined);
  const body = await res?.json().catch(() => null);
  if (!res?.ok || !body) throw new ModelError(body?.error ?? "Не получилось поискать в учебнике. Попробуй ещё раз.");
  return body;
}

/** Sends the conversation to our server and reports the answer as it grows. Throws a message for the pupil. */
export async function ask(mode: Mode, messages: Message[], onText: (text: string) => void) {
  const failed = "Не получилось связаться с моделью. Попробуй ещё раз.";
  let text = "";
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, messages }),
    });
    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => null);
      throw new ModelError(body?.error ?? failed);
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      onText((text += value));
    }
  } catch (e) {
    throw e instanceof ModelError ? e : new ModelError(failed);
  }
  if (!text.trim()) throw new ModelError(failed);
}

export class ModelError extends Error {}
