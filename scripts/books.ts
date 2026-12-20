// npm run books: cuts the textbooks into chunks for the chat: the text goes into profu.db for search, the picture of it into data/books/chunks. Needs pdftotext (brew install poppler).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { BOOKS } from "../data/books.ts";
import { embed, getModel } from "../lib/embed.ts";
import { stems } from "../lib/stems.ts";

const { values } = parseArgs({ options: { db: { type: "string", default: "profu.db" } } });

// Headings of the maths books use an old font, so the letters with diacritics come out as signs: "Func\\ia" is "Funcția".
const SIGNS: Record<string, string> = { "\\": "ț", "[": "ș", "{": "Ș", "=": "ă", "]": "î", "}": "Î" };
const decode = (text: string) => (/^(?:§|\d\.\d\.)/.test(text)
  ? text.replace(/[\\[\]{}=](?=\p{L})|(?<=\p{L})[\\=]/gu, (c) => SIGNS[c])
  : text);
const tidy = (text: string) => text.replace(/([a-zăâîșțşţ])[-\u00ad]\s+([a-zăâîșțşţ])/g, "$1$2").replace(/\s+/g, " ").trim();

const EXERCISES = /^(?:Exerci\S+ \S+ probleme|Test sumativ|(?:Fix|Form|Dezvolt)[=ăa]m )/;
const PART = /^\d\.\d\.(?:\d\.)?\s*[A-ZĂÂÎȘȚ]/;

const TOP = 48, BOTTOM = 718; // the text of a page, without the running header and footer, in PDF points
const DPI = 144;
const PICTURES = "data/books/chunks";

type Line = { order: number; top: number; bottom: number; text: string };
type Chunk = { book: string; page: number; section: string; heading: string; text: string; top: number; bottom: number };

const entities: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&amp;": "&" };
const textOf = (lines: Line[]) => tidy([...lines].sort((a, b) => a.order - b.order).map((l) => l.text).join("\n"));

/** Lines of every page from top to bottom. */
function readPages(file: string, whole?: boolean): Line[][] {
  const html = execFileSync("pdftotext", ["-bbox-layout", "-enc", "UTF-8", file, "-"], { encoding: "utf8", maxBuffer: 256e6 });
  return html.split("<page ").slice(1).map((page) =>
    [...page.matchAll(/<line xMin="[\d.]+" yMin="([\d.]+)" xMax="[\d.]+" yMax="([\d.]+)">(.*?)<\/line>/gs)]
      .map(([, top, bottom, words], order) => ({
        order, top: +top, bottom: +bottom,
        text: [...words.matchAll(/>([^<\n]+)<\/word>/g)].map((w) => w[1]).join(" ").replace(/&\w+;/g, (e) => entities[e] ?? e),
      }))
      .map((l) => (whole ? l : { ...l, text: decode(l.text) }))
      .filter((l) => l.top > TOP && l.bottom < BOTTOM)
      .sort((a, b) => a.top - b.top));
}

mkdirSync("data/books", { recursive: true });
const chunks: Chunk[] = [];
for (const book of BOOKS) {
  const file = `data/books/${book.id}.pdf`;
  if (!existsSync(file)) {
    const res = await fetch(book.url);
    if (!res.ok || !res.headers.get("content-type")?.includes("pdf")) throw new Error(`${book.url}: ${res.status}`);
    writeFileSync(file, new Uint8Array(await res.arrayBuffer()));
  }
  // Array index = the number printed on the page. Page 0 is the last one before it, and it is never used.
  const pages = [[], ...readPages(file, book.whole).slice(book.before)];
  if (book.whole) {
    for (let page = book.sections[0][0]; page <= book.last; page++) {
      const section = book.sections.findLast(([p]) => p <= page)![1];
      // The decorative font of the history headings has no letters in it, only random signs.
      const text = tidy(pages[page].toSorted((a, b) => a.order - b.order).map((l) => l.text).filter((s) => !/[\u0300-\u036f]/.test(s)).join("\n"));
      if (section && text.length > 400) chunks.push({ book: book.id, page, section, heading: "", text, top: 0, bottom: Infinity });
    }
    continue;
  }
  let section = book.sections[0][1], exercise = false;
  for (let page = book.sections[0][0]; page <= book.last; page++) {
    const starts = book.sections.filter(([p]) => p === page).map(([, title]) => title);
    const open = (title: string) => { section = title; exercise = !title.startsWith("§"); };
    // Without a title among the lines, the new section takes the whole page.
    if (starts.length && !pages[page].some((l) => /^§/.test(l.text))) open(starts.pop()!);

    const cut: (Line[] & { section?: string })[] = [];
    let stop = true;
    for (const line of pages[page]) {
      const title = /^§/.test(line.text) && starts.length > 0;
      if (title) open(starts.shift()!);
      else if (EXERCISES.test(line.text)) exercise = true;
      const part = PART.test(line.text) && section.startsWith("§");
      if (part) exercise = false;
      if (exercise) {
        // Exercises are not chunks, but they end the one above them.
        if (!stop) cut.push([line]);
        stop = true;
        continue;
      }
      // A chunk is everything under one heading on a page. Smaller cuts tear boxes and solutions apart.
      const last = cut.at(-1);
      const heading = last?.length === 1 && /^§/.test(last[0].text);
      if (stop || title || (part && !heading)) cut.push(Object.assign([], { section }));
      stop = false;
      cut.at(-1)!.push(line);
    }
    const found: (Chunk & { next: number })[] = [];
    cut.forEach((lines, i) => {
      if (!lines.section) return;
      const top = Math.min(...lines.map((l) => l.top));
      const next = cut[i + 1] ? Math.min(...cut[i + 1].map((l) => l.top)) : BOTTOM;
      const text = textOf(lines), before = found.at(-1);
      // A short tail says little on its own.
      if (text.length < 150 && before && before.next === top && before.section === lines.section) {
        Object.assign(before, { text: `${before.text} ${text}`, bottom: next, next });
      } else found.push({ book: book.id, page, section: lines.section, heading: tidy(lines.find((l) => PART.test(l.text))?.text ?? ""), text, top, bottom: next, next });
    });
    chunks.push(...found.filter((c) => c.text.length > 150));
  }
}

// Every picture is a strip of the page, cut where the chunk starts and ends, without the white margins.
rmSync(PICTURES, { recursive: true, force: true });
mkdirSync(PICTURES, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "books-"));
const px = (points: number) => Math.round((points * DPI) / 72);
const sizes: [number, number][] = [];
let drawn = "";
for (const [i, c] of chunks.entries()) {
  const name = `${c.book}-${c.page}`;
  if (drawn !== name) {
    const n = String(c.page + BOOKS.find((b) => b.id === c.book)!.before);
    execFileSync("pdftoppm", ["-r", String(DPI), "-f", n, "-l", n, "-singlefile", "-png", `data/books/${c.book}.pdf`, join(tmp, "page")]);
    drawn = name;
  }
  const page = sharp(await sharp(join(tmp, "page.png")).toBuffer());
  const { width, height } = await page.metadata();
  const top = Math.max(0, px(c.top - 4)), bottom = c.bottom === Infinity ? height : Math.min(height, px(c.bottom - 3));
  const strip = await page.extract({ left: 0, top, width, height: bottom - top }).toBuffer();
  const info = await sharp(strip).trim({ background: "#ffffff", threshold: 12 })
    .extend({ top: 16, bottom: 16, left: 16, right: 16, background: "#ffffff" }).webp({ quality: 85 }).toFile(`${PICTURES}/${i + 1}.webp`);
  sizes.push([info.width, info.height]);
}
rmSync(tmp, { recursive: true });

// The model reads 512 tokens at most, so a long chunk gets several vectors.
await getModel();
const vectors: [chunk: number, vector: Float32Array][] = [];
for (const [i, c] of chunks.entries()) {
  for (let from = 0; from < c.text.length; from += 500) {
    vectors.push([i + 1, await embed("document", `${c.section}. ${c.heading}. ${c.text.slice(from, from + 700)}`)]);
  }
}

const db = new DatabaseSync(values.db);
db.exec(`
  BEGIN;
  DROP TABLE IF EXISTS book_vectors; DROP TABLE IF EXISTS book_chunks; DROP TABLE IF EXISTS book_search;
  CREATE TABLE book_chunks (id INTEGER PRIMARY KEY, book TEXT NOT NULL, page INTEGER NOT NULL, section TEXT NOT NULL, heading TEXT NOT NULL, text TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL);
  CREATE TABLE book_vectors (chunk_id INTEGER NOT NULL REFERENCES book_chunks(id), vector BLOB NOT NULL);
  CREATE VIRTUAL TABLE book_search USING fts5(section, heading, text);
`);
const chunk = db.prepare("INSERT INTO book_chunks VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
const search = db.prepare("INSERT INTO book_search (rowid, section, heading, text) VALUES (?, ?, ?, ?)");
chunks.forEach((c, i) => {
  chunk.run(i + 1, c.book, c.page, c.section, c.heading, c.text, ...sizes[i]);
  search.run(i + 1, stems(c.section).join(" "), stems(c.heading).join(" "), stems(c.text).join(" "));
});
const add = db.prepare("INSERT INTO book_vectors VALUES (?, ?)");
for (const [id, v] of vectors) add.run(id, new Uint8Array(v.buffer));
db.exec("COMMIT");
console.log(`${BOOKS.length} textbooks, ${chunks.length} chunks, ${vectors.length} vectors`);
process.exit(); // the model keeps the process alive
