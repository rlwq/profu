import { Rich } from "@/components/Rich";
import type { Note } from "@/lib/books";

export type Reply = { text: string; notes?: Note[]; error?: string; waiting?: boolean };

export function ModelReply({ reply }: { reply: Reply }) {
  const { text, notes, error } = reply;
  return (
    <>
      {text && <p className="written-answer"><Rich>{text}</Rich></p>}
      {notes && (notes.length ? <Notes notes={notes} /> : <p>В учебниках за 8 и 9 класс такого не нашёл. Попробуй спросить другими словами.</p>)}
      {!text && !notes && !error && <p className="muted">Думаю…</p>}
      {error && <p className="bad" role="alert">{error}</p>}
    </>
  );
}

/** The best piece is shown as it is printed, the rest are links to pages. */
function Notes({ notes: [best, ...more] }: { notes: Note[] }) {
  const page = (n: Note) => `${n.grade} класс, с. ${n.page}`;
  return (
    <figure className="note">
      <figcaption>
        <span className="medium">{best.heading || best.section}</span>
        <a href={best.url} target="_blank" rel="noopener">Учебник, {page(best)}</a>
      </figcaption>
      <div className="clip">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/books/${best.id}`} width={best.width} height={best.height} alt={`Отрывок из учебника: ${best.heading || best.section}, ${page(best)}`} />
      </div>
      {more.length > 0 && (
        <p className="pages">
          <span className="muted">Ещё по теме:</span>
          {more.map((n) => <a key={n.id} href={n.url} target="_blank" rel="noopener">{page(n)}</a>)}
        </p>
      )}
    </figure>
  );
}
