// Search in the textbooks (npm run books). It writes nothing itself: the pupil gets a piece of the textbook as it is printed.
// We tried letting the model choose among the found pages, and it chose no better than the search (npm run eval:books).
import type { DatabaseSync } from "node:sqlite";
import { BOOKS } from "../data/books.ts";
import { stems } from "./stems.ts";

type Found = { id: number; book: string; page: number; section: string; heading: string; text: string; width: number; height: number };
/** A piece of a textbook. Its picture is at /api/books/<id>. */
export type Note = { id: number; grade: number; section: string; heading: string; page: number; url: string; width: number; height: number };

type Hit = Found & { score: number };
const pageOf = (f: Found) => `${f.book} ${f.page}`;

// The best question about the textbook scored 0.28 and up in our checks, the best off-topic one 0.26.
const CLOSE = 0.27;

/** The pages with the best chunks. Goes by words and by meaning: words are better at terms, meaning at the pupil's own way of putting it. */
export function findPages(db: DatabaseSync, question: string, vector: Float32Array, limit = 3): Found[] {
  const close = byMeaning(db, vector);
  if (!close.length || close[0].score < CLOSE) return [];
  // Only places in the two lists count, as their scores cannot be compared. Meaning weighs twice as much.
  const pages = new Map<string, Hit>();
  const add = (list: Found[], weight: number) => list.forEach((f, i) => {
    const page = pages.get(pageOf(f)) ?? { ...f, score: 0 };
    page.score += weight / (10 + i);
    pages.set(pageOf(f), page);
  });
  add(close, 2);
  add(byWords(db, question), 1);
  return [...pages.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Up to 20 pages, the best chunk of each. */
function bestPages<T extends Found>(found: T[]): T[] {
  const pages = new Map<string, T>();
  for (const f of found) if (!pages.has(pageOf(f))) pages.set(pageOf(f), f);
  return [...pages.values()].slice(0, 20);
}

function byMeaning(db: DatabaseSync, vector: Float32Array): Hit[] {
  const rows = db.prepare("SELECT c.*, v.vector FROM book_vectors v JOIN book_chunks c ON c.id = v.chunk_id").all() as (Found & { vector: Uint8Array })[];
  const hits = rows.map(({ vector: bytes, ...chunk }) => {
    const other = new Float32Array(bytes.slice().buffer);
    let score = 0;
    for (let i = 0; i < other.length; i++) score += other[i] * vector[i];
    return { ...chunk, score };
  });
  return bestPages(hits.sort((a, b) => b.score - a.score));
}

function byWords(db: DatabaseSync, question: string): Found[] {
  const words = [...new Set(stems(question))];
  if (!words.length) return [];
  // A word of 5 letters or more also matches longer words with the same beginning.
  const query = words.map((w) => (w.length >= 5 ? `"${w}"*` : `"${w}"`)).join(" OR ");
  const found = db.prepare(`
    SELECT c.* FROM book_search JOIN book_chunks c ON c.id = book_search.rowid
    WHERE book_search MATCH ? ORDER BY bm25(book_search, 5, 5, 1.5) LIMIT 30
  `).all(query) as Found[];
  // One common word out of many is a coincidence, not an answer. In a short question every word counts.
  const enough = words.length <= 2 ? words.length : Math.floor(words.length / 3) + 1;
  return bestPages(found.filter((f) => {
    const chunk = stems(`${f.section} ${f.text}`);
    return words.filter((w) => chunk.some((c) => (w.length >= 5 ? c.startsWith(w) : c === w))).length >= enough;
  }));
}

export function toNote({ id, book, page, section, heading, width, height }: Found): Note {
  const { grade, url } = BOOKS.find((b) => b.id === book)!;
  return { id, grade, section, heading, page, url: `${url}#page=${page + 1}`, width, height }; // the cover is page 1 of the PDF
}
