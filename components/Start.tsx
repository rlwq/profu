"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Composer } from "@/components/Composer";
import { ModelReply, type Reply } from "@/components/ModelReply";
import { Rich } from "@/components/Rich";
import { Top } from "@/components/Top";
import { ask, findInBooks, type Message } from "@/lib/model";
import { SUBJECTS, TOPICS, type SubjectId, type Topic } from "@/lib/subjects";

type Turn = { question: string; reply: Reply };
type Chat = { id: number; topic?: Topic; picked?: string; turns: Turn[] };

/** "Тестируй меня" and the like, typed instead of pressing the button. */
const WANTS_TEST = /^\s*(?:(?:ну|давай|а|теперь|пожалуйста)[\s,]+)*(?:про)?тестируй|проверь меня|дай (?:мне )?(?:тест|задач)|хочу (?:тест|задач)/i;

let chatId = 0;
const newChat = (topic?: Topic): Chat => ({ id: ++chatId, topic, turns: [] });

function history({ topic, picked, turns }: Chat): Message[] {
  const messages: Message[] = [];
  if (topic) messages.push({ role: "user", content: topic.q }, { role: "assistant", content: `${topic.a} ${topic.ask}` });
  if (topic && picked) messages.push({ role: "user", content: picked }, { role: "assistant", content: picked === topic.right ? topic.yes : topic.no });
  for (const t of turns) {
    if (t.reply.text && !t.reply.error) messages.push({ role: "user", content: t.question }, { role: "assistant", content: t.reply.text });
  }
  return messages;
}

export function Start({ initial, topic, attempt }: { initial: SubjectId; topic?: string; attempt?: string }) {
  const [subject, setSubject] = useState(initial);
  const [chats, setChats] = useState<Partial<Record<SubjectId, Chat>>>({});
  const info = SUBJECTS.find((s) => s.id === subject)!;
  const chat = chats[subject];
  const busy = chat?.turns.some((t) => t.reply.waiting);
  const router = useRouter();
  const test = subject === "math" && topic && attempt ? `/test?${new URLSearchParams({ topic, attempt })}` : undefined;
  const put = (next?: Chat) => setChats((all) => ({ ...all, [subject]: next }));

  async function send(chat: Chat, question: string) {
    const index = chat.turns.length;
    put({ ...chat, turns: [...chat.turns, { question, reply: { text: "", waiting: true } }] });
    // The pupil may switch subjects or start over meanwhile, so only touch the chat we asked from.
    const update = (change: Partial<Reply>) =>
      setChats((all) => {
        const now = all[subject];
        if (now?.id !== chat.id) return all;
        return { ...all, [subject]: { ...now, turns: now.turns.map((t, i) => (i === index ? { ...t, reply: { ...t.reply, ...change } } : t)) } };
      });
    try {
      if (subject === "math") update({ notes: await findInBooks(question) });
      else await ask(subject, [...history(chat), { role: "user", content: question }], (text) => update({ text }));
      update({ waiting: false });
    } catch (e) {
      update({ waiting: false, error: (e as Error).message });
    }
  }

  const asked = useRef(false);
  useEffect(() => {
    if (!topic || asked.current) return;
    asked.current = true;
    send(newChat(), `Объясни мне тему «${topic}»`);
  });

  return (
    <div className="screen">
      <Top subject={subject} onSubject={setSubject}>
        {attempt ? <Link href={`/result/${attempt}/plan`} className="link">К плану</Link> : chat ? <button className="link" onClick={() => put()}>Новый чат</button> : <Link href="/login" className="link">Войти</Link>}
      </Top>
      <main className="scroll">
        {chat ? (
          <Conversation chat={chat} test={test} onPick={(picked) => put({ ...chat, picked })} />
        ) : (
          <div className="start">
            {subject === "math" ? (
              <div className="hero">
                <h1>Узнай, сколько баллов ты можешь потерять на экзамене</h1>
                <p>Реши пробник по математике за 9 класс. Покажем, в каких темах, и поможем их вернуть.</p>
                <Link href="/exam" className="button">Сдать пробник</Link>
                <span className="small muted">12 заданий, до 120 минут, без регистрации</span>
              </div>
            ) : (
              <h1 style={{ textAlign: "center" }}>{info.heading}</h1>
            )}
            <Composer key={subject} label="Твой вопрос" placeholder={info.hint} onSend={(text) => send(newChat(), text)} />
            {subject !== "math" && (
              <div className="cards">
                {Object.entries(TOPICS).filter(([, t]) => t.subject === subject).map(([id, topic]) => (
                  <button key={id} className="card" onClick={() => put(newChat(topic))}><Rich>{topic.q}</Rich></button>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      {chat && (
        <div className="dock">
          <Composer key={subject} label="Сообщение" placeholder="Спроси ещё" busy={busy} onSend={(text) => (test && WANTS_TEST.test(text) ? router.push(test) : send(chat, text))} />
        </div>
      )}
    </div>
  );
}

function Conversation({ chat, test, onPick }: { chat: Chat; test?: string; onPick: (option: string) => void }) {
  const { topic, picked } = chat;
  const last = useRef<HTMLDivElement>(null);
  // Pieces of the textbook come all at once and are tall, so the question goes to the top again with them.
  const found = !!chat.turns.at(-1)?.reply.notes;
  useEffect(() => {
    last.current?.scrollIntoView({ block: "start" });
  }, [chat.turns.length, found]);
  return (
    <div className="log" role="log" aria-label="Переписка">
      {topic && <p className="mine"><Rich>{topic.q}</Rich></p>}
      {topic && (
        <div className="reply">
          {topic.figure === "correction" && (
            <p lang="ro" style={{ fontSize: 18 }}>Am cumpărat <s className="bad">doi</s> <b className="strong">două</b> mere.</p>
          )}
          <p><Rich>{topic.a}</Rich></p>
          <p className="medium"><Rich>{topic.ask}</Rich></p>
          <div className="options">
            {topic.opts.map((o) => (
              <button key={o} disabled={!!picked} onClick={() => onPick(o)} className={`option${picked && o === topic.right ? " right" : picked === o ? " wrong" : ""}`}>
                <Rich>{o}</Rich>
              </button>
            ))}
          </div>
          {picked && <p><Rich>{picked === topic.right ? topic.yes : topic.no}</Rich></p>}
        </div>
      )}
      {chat.turns.map((t, i) => (
        <div key={i} ref={i === chat.turns.length - 1 ? last : undefined} className="stack" style={{ gap: 22 }}>
          <p className="mine">{t.question}</p>
          <ModelReply reply={t.reply} />
          {test && i === chat.turns.length - 1 && t.reply.notes && <Link href={test} className="button compact" style={{ alignSelf: "flex-start" }}>Проверить себя</Link>}
        </div>
      ))}
    </div>
  );
}
