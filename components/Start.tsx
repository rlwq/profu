"use client";

import Link from "next/link";
import { useState } from "react";
import { Composer } from "@/components/Composer";
import { Rich } from "@/components/Rich";
import { Top } from "@/components/Top";
import { SUBJECTS, TOPICS, type SubjectId, type Topic } from "@/lib/subjects";

const NO_MODEL = "Здесь ответит модель. Пока она не подключена.";

type Chat = { topic?: Topic; own?: string; picked?: string; more: string[] };

export function Start({ initial }: { initial: SubjectId }) {
  const [subject, setSubject] = useState(initial);
  const [chats, setChats] = useState<Partial<Record<SubjectId, Chat>>>({});
  const info = SUBJECTS.find((s) => s.id === subject)!;
  const chat = chats[subject];
  const put = (next?: Chat) => setChats({ ...chats, [subject]: next });

  return (
    <div className="screen">
      <Top subject={subject} onSubject={setSubject}>
        {chat ? <button className="link" onClick={() => put()}>Новый чат</button> : <Link href="/login" className="link">Войти</Link>}
      </Top>
      <main className="scroll">
        {chat ? (
          <Conversation chat={chat} onPick={(picked) => put({ ...chat, picked })} />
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
            <Composer key={subject} label="Твой вопрос" placeholder={info.hint} onSend={(own) => put({ own, more: [] })} />
            {subject !== "math" && (
              <div className="cards">
                {Object.entries(TOPICS).filter(([, t]) => t.subject === subject).map(([id, topic]) => (
                  <button key={id} className="card" onClick={() => put({ topic, more: [] })}><Rich>{topic.q}</Rich></button>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      {chat && (
        <div className="dock">
          <Composer key={subject} label="Сообщение" placeholder="Спроси ещё" onSend={(text) => put({ ...chat, more: [...chat.more, text] })} />
        </div>
      )}
    </div>
  );
}

function Conversation({ chat, onPick }: { chat: Chat; onPick: (option: string) => void }) {
  const { topic, picked } = chat;
  return (
    <div className="log" role="log" aria-label="Переписка">
      <p className="mine">{topic ? <Rich>{topic.q}</Rich> : chat.own}</p>
      {topic ? (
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
      ) : (
        <p>{NO_MODEL}</p>
      )}
      {chat.more.map((text, i) => (
        <div key={i} style={{ display: "contents" }}>
          <p className="mine">{text}</p>
          <p>{NO_MODEL}</p>
        </div>
      ))}
    </div>
  );
}
