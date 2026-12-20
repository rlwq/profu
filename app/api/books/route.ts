import { findNotes } from "@/lib/db";
import { SUBJECTS } from "@/lib/subjects";

/** Finds textbook pages for the pupil's question. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = body?.question;
  const subject = SUBJECTS.find((s) => s.id === body?.subject)?.id;
  if (!subject || typeof question !== "string" || !question.trim() || question.length > 4000) {
    return Response.json({ error: "Couldn’t read the question." }, { status: 400 });
  }
  try {
    return Response.json(await findNotes(subject, question));
  } catch (e) {
    console.error("Textbook search failed (is npm run books done?):", e);
    return Response.json({ error: "The textbooks are not available right now." }, { status: 500 });
  }
}
