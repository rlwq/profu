import { findNotes } from "@/lib/db";

/** Finds textbook pages for the pupil's question. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = body?.question;
  if (typeof question !== "string" || !question.trim() || question.length > 4000) {
    return Response.json({ error: "Вопрос не получилось прочитать." }, { status: 400 });
  }
  try {
    return Response.json(await findNotes(question));
  } catch (e) {
    console.error("Textbook search failed (is npm run books done?):", e);
    return Response.json({ error: "Учебники сейчас недоступны." }, { status: 500 });
  }
}
