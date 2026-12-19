"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookNotes } from "@/components/BookNotes";
import { Composer } from "@/components/Composer";
import { Top } from "@/components/Top";
import type { Note } from "@/lib/books";
import { myAttempts } from "@/lib/mine";
import { findInBooks } from "@/lib/search";
import { subjectOf, type SubjectId } from "@/lib/subjects";

type Turn = { question: string; notes?: Note[]; error?: string };
type Chat = { id: number; turns: Turn[] };

/** "Тестируй меня" and the like, typed instead of pressing the button. */
const WANTS_TEST = /^\s*(?:(?:ну|давай|а|теперь|пожалуйста)[\s,]+)*(?:про)?тестируй|проверь меня|дай (?:мне )?(?:тест|задач)|хочу (?:тест|задач)/i;

let chatId = 0;
const newChat = (): Chat => ({ id: ++chatId, turns: [] });

/** `test` is the address of a test on the topic, when there are tasks for it. */
export function Start({ initial, topic, attempt, test }: { initial: SubjectId; topic?: string; attempt?: string; test?: string }) {
  const [subject, setSubject] = useState(initial);
  const [chats, setChats] = useState<Partial<Record<SubjectId, Chat>>>({});
  const [known, setKnown] = useState(false);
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

  useEffect(() => setKnown(myAttempts().length > 0), []);

  const asked = useRef(false);
  useEffect(() => {
    if (!topic || asked.current) return;
    asked.current = true;
    send(newChat(), `Объясни мне тему «${topic}»`);
  });

  return (
    <div className="screen">
      <Top subject={subject} onSubject={setSubject}>
        {attempt ? <Link href={`/result/${attempt}/plan`} className="link">К плану</Link>
          : chat ? <button className="link" onClick={() => put()}>Новый чат</button>
          : known && <Link href={`/progress?subject=${subject}`} className="link">Мой прогресс</Link>}
      </Top>
      <main className="scroll">
        {chat ? (
          <Conversation chat={chat} test={check} />
        ) : (
          <div className="start">
            <div className="hero">
              <h1>Узнай, сколько баллов ты можешь потерять на экзамене</h1>
              <p>Реши пробник по {info.by} за 9 класс. Покажем, в каких темах, и поможем их вернуть.</p>
              <Link href={`/exam?subject=${subject}`} className="button">Сдать пробник</Link>
              <span className="small muted">До 120 минут, без регистрации</span>
            </div>
            <Composer key={subject} label="Твой вопрос" placeholder="Или найди тему в учебнике" onSend={(text) => send(newChat(), text)} />
          </div>
        )}
      </main>
      {chat && (
        <div className="dock">
          <Composer key={subject} label="Сообщение" placeholder="Спроси ещё" busy={busy} onSend={(text) => (check && WANTS_TEST.test(text) ? router.push(check) : send(chat, text))} />
        </div>
      )}
    </div>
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
    <div className="log" role="log" aria-label="Переписка">
      {turns.map((t, i) => (
        <div key={i} ref={i === turns.length - 1 ? last : undefined} className="stack" style={{ gap: 22 }}>
          <p className="mine">{t.question}</p>
          {t.notes ? <BookNotes notes={t.notes} /> : t.error ? <p className="bad" role="alert">{t.error}</p> : <p className="muted">Ищу в учебнике…</p>}
          {test && i === turns.length - 1 && t.notes && <Link href={test} className="button compact" style={{ alignSelf: "flex-start" }}>Проверить себя</Link>}
        </div>
      ))}
    </div>
  );
}
