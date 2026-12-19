import { getProgress } from "@/lib/db";
import { MAX_MINE } from "@/lib/mine";

/** Sums up the attempts that this browser remembers. */
export async function POST(request: Request) {
  const ids = (await request.json().catch(() => null))?.ids;
  if (!Array.isArray(ids) || ids.length > MAX_MINE || !ids.every((id) => typeof id === "string")) {
    return Response.json({ error: "Прогресс не получилось прочитать." }, { status: 400 });
  }
  return Response.json(getProgress(ids));
}
