"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookNotes } from "@/components/BookNotes";
import { Composer } from "@/components/Composer";
import { Shell } from "@/components/Shell";
import { Subjects } from "@/components/Subjects";
import type { Note } from "@/lib/books";
import { findInBooks } from "@/lib/search";
import { subjectOf, type SubjectId } from "@/lib/subjects";

type Turn = { question: string; notes?: Note[]; error?: string };
type Chat = { id: number; turns: Turn[] };

/** "Test me" and the like, typed instead of pressing the button. */
const WANTS_TEST = /\b(?:test|quiz|check) me\b|\bgive me an? (?:test|task|problem)|\b(?:testeaz[ăa]|verific[ăa])-m[ăa]/i;

let chatId = 0;
const newChat = (): Chat => ({ id: ++chatId, turns: [] });

/** `test` is the address of a test on the topic, when there are tasks for it. */
export function Start({ initial, topic, attempt, test }: { initial: SubjectId; topic?: string; attempt?: string; test?: string }) {
  const [subject, setSubject] = useState(initial);
  const [chats, setChats] = useState<Partial<Record<SubjectId, Chat>>>({});
  const info = subjectOf(subject);
  const chat = chats[subject];
  const last = chat?.turns.at(-1);
  const busy = !!last && !last.notes && !last.error;
  const router = useRouter();
  const check = subject === initial ? test : undefined;
  const put = (next?: Chat) => setChats((all) => ({ ...all, [subject]: next }));

  async function send(chat: Chat, question: string) {
    const index = chat.turns.length;
    put({ ...chat, turns: [...chat.turns, { question }] });
    const change = await findInBooks(subject, question).then((notes) => ({ notes }), (e: Error) => ({ error: e.message }));
    // The pupil may switch subjects or start over meanwhile, so only touch the chat we asked from.
    setChats((all) => {
      const now = all[subject];
      if (now?.id !== chat.id) return all;
      return { ...all, [subject]: { ...now, turns: now.turns.map((t, i) => (i === index ? { ...t, ...change } : t)) } };
    });
  }

  const asked = useRef(false);
  useEffect(() => {
    if (!topic || asked.current) return;
    asked.current = true;
    send(newChat(), `Show me the topic “${topic}”`);
  });

  return (
    <Shell subject={subject} at={chat ? undefined : "home"}>
      <div className={chat ? "screen" : undefined}>
        <Subjects subject={subject} onSubject={setSubject} />
        {chat ? (
          <>
            <div className="bar">
              {attempt ? <Link href={`/result/${attempt}/plan`} className="link">← Back to plan</Link> : <span className="medium">Textbook search</span>}
              {!attempt && <button className="button light compact" onClick={() => put()}>New chat</button>}
            </div>
            <main className="scroll"><Conversation chat={chat} test={check} /></main>
            <div className="dock">
              <Composer key={subject} label="Message" placeholder="Ask something else" busy={busy} onSend={(text) => (check && WANTS_TEST.test(text) ? router.push(check) : send(chat, text))} />
            </div>
          </>
        ) : (
          <main className="start">
            <section className="hero">
              <div>
                <h1>Ready for the exam?</h1>
                <p>See which topics could cost you points.</p>
                <Link href={`/exam?subject=${subject}`} className="button">Take a mock exam →</Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/frog.webp" width={1320} height={820} alt="" />
            </section>
            <section className="find">
              <h2>Search the textbook</h2>
              <Composer key={subject} label="Your question" placeholder={`For example: ${info.example}`} onSend={(text) => send(newChat(), text)} />
            </section>
          </main>
        )}
      </div>
    </Shell>
  );
}

function Conversation({ chat: { turns }, test }: { chat: Chat; test?: string }) {
  const last = useRef<HTMLDivElement>(null);
  // Pieces of the textbook come all at once and are tall, so the question goes to the top again with them.
  const found = !!turns.at(-1)?.notes;
  useEffect(() => {
    last.current?.scrollIntoView({ block: "start" });
  }, [turns.length, found]);
  return (
    <div className="log" role="log" aria-label="Conversation">
      {turns.map((t, i) => (
        <div key={i} ref={i === turns.length - 1 ? last : undefined} className="stack" style={{ gap: 22 }}>
          <p className="mine">{t.question}</p>
          <div className="reply">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/frog-face.webp" width={40} height={40} alt="" className="face" />
            <div className="bubble">{t.notes ? <BookNotes notes={t.notes} /> : t.error ? <p className="bad" role="alert">{t.error}</p> : <p className="muted">Searching the textbook…</p>}</div>
          </div>
          {test && i === turns.length - 1 && t.notes && <Link href={test} className="button compact after">Test yourself</Link>}
        </div>
      ))}
    </div>
  );
}
