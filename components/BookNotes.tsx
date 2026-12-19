import type { Note } from "@/lib/books";

/** The best piece is shown as it is printed, the rest are links to pages. */
export function BookNotes({ notes: [best, ...more] }: { notes: Note[] }) {
  if (!best) return <p>В учебнике такого не нашёл. Попробуй спросить другими словами.</p>;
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
