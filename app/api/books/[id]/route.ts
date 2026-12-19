import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The picture of one chunk of a textbook, made by npm run books. */
export async function GET(_: Request, { params }: RouteContext<"/api/books/[id]">) {
  const { id } = await params;
  if (!/^\d{1,6}$/.test(id)) return new Response(null, { status: 404 });
  const picture = await readFile(join(process.cwd(), "data/books/chunks", `${id}.webp`)).catch(() => null);
  if (!picture) return new Response(null, { status: 404 });
  // The numbers change when the books are cut anew, so the browser must ask again.
  return new Response(new Uint8Array(picture), { headers: { "Content-Type": "image/webp", "Cache-Control": "no-cache" } });
}
