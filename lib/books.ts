// Search in the textbooks (npm run books). It writes nothing itself: the pupil gets a piece of the textbook as it is printed.
// We tried letting the model choose among the found pages, and it chose no better than the search (npm run eval:books).
import type { DatabaseSync } from "node:sqlite";
import { BOOKS } from "../data/books.ts";
import type { Subject } from "../data/types.ts";
import { stems } from "./stems.ts";

type Found = { id: number; book: string; page: number; section: string; heading: string; text: string; width: number; height: number };
/** A piece of a textbook. Its picture is at /api/books/<id>. */
export type Note = { id: number; grade: number; section: string; heading: string; page: number; url: string; width: number; height: number };

type Hit = Found & { score: number };
const pageOf = (f: Found) => `${f.book} ${f.page}`;

// In our checks questions about the textbook scored 0.32 and up (single terms go by words), off-topic ones mostly below 0.315.
const CLOSE = 0.315;

/** The pages with the best chunks. Goes by words and by meaning: words are better at terms, meaning at the pupil's own way of putting it. */
export function findPages(db: DatabaseSync, subject: Subject, question: string, vector: Float32Array, limit = 3): Found[] {
  const books = JSON.stringify(BOOKS.filter((b) => b.subject === subject).map((b) => b.id));
  const close = byMeaning(db, books, vector);
  const same = byWords(db, books, question);
  // A single term says little about the meaning, so for it the word in the textbook is enough.
  if (!close.length || (close[0].score < CLOSE && !(same.length && stems(question).length === 1))) return [];
  // Only places in the two lists count, as their scores cannot be compared. Meaning weighs twice as much.
  const pages = new Map<string, Hit>();
  const add = (list: Found[], weight: number) => list.forEach((f, i) => {
    const page = pages.get(pageOf(f)) ?? { ...f, score: 0 };
    page.score += weight / (10 + i);
    pages.set(pageOf(f), page);
  });
  add(close, 2);
  add(same, 1);
  return [...pages.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Up to 20 pages, the best chunk of each. */
function bestPages<T extends Found>(found: T[]): T[] {
  const pages = new Map<string, T>();
  for (const f of found) if (!pages.has(pageOf(f))) pages.set(pageOf(f), f);
  return [...pages.values()].slice(0, 20);
}

function byMeaning(db: DatabaseSync, books: string, vector: Float32Array): Hit[] {
  const rows = db.prepare("SELECT c.*, v.vector FROM book_vectors v JOIN book_chunks c ON c.id = v.chunk_id WHERE c.book IN (SELECT value FROM json_each(?))").all(books) as (Found & { vector: Uint8Array })[];
  const hits = rows.map(({ vector: bytes, ...chunk }) => {
    const other = new Float32Array(bytes.slice().buffer);
    let score = 0;
    for (let i = 0; i < other.length; i++) score += other[i] * vector[i];
    return { ...chunk, score };
  });
  return bestPages(hits.sort((a, b) => b.score - a.score));
}

function byWords(db: DatabaseSync, books: string, question: string): Found[] {
  const words = [...new Set(stems(question))];
  if (!words.length) return [];
  // A word of 5 letters or more also matches longer words with the same beginning.
  const query = words.map((w) => (w.length >= 5 ? `"${w}"*` : `"${w}"`)).join(" OR ");
  const found = db.prepare(`
    SELECT c.* FROM book_search JOIN book_chunks c ON c.id = book_search.rowid
    WHERE book_search MATCH ? AND c.book IN (SELECT value FROM json_each(?)) ORDER BY bm25(book_search, 5, 5, 1.5) LIMIT 30
  `).all(query, books) as Found[];
  // One common word out of many is a coincidence, not an answer. In a short question every word counts.
  const enough = words.length <= 2 ? words.length : Math.floor(words.length / 3) + 1;
  return bestPages(found.filter((f) => {
    const chunk = stems(`${f.section} ${f.text}`);
    return words.filter((w) => chunk.some((c) => (w.length >= 5 ? c.startsWith(w) : c === w))).length >= enough;
  }));
}

export function toNote({ id, book, page, section, heading, width, height }: Found): Note {
  const { grade, url, before } = BOOKS.find((b) => b.id === book)!;
  return { id, grade, section, heading, page, url: `${url}#page=${page + before}`, width, height };
}
