"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Composer } from "@/components/Composer";
import { ModelReply, type Reply } from "@/components/ModelReply";
import { Rich } from "@/components/Rich";
import { Top } from "@/components/Top";
import { accept, OPENERS, type StepId, type Turn } from "@/lib/lesson";
import { ask, type Message } from "@/lib/model";

const SHEET: { line: string; mark?: string; note?: string }[] = [
  { line: "Пропущено", mark: "−1", note: "Не написано, что такое x и y" },
  { line: "$x + y = 20$" },
  { line: "$4x + 6y = 104$", mark: "✓", note: "Система верная" },
  { line: "$x = 20 - y$" },
  { line: "$4(20 - y) + 6y = 104$" },
  { line: "$y = 12$", mark: "−1", note: "Не обосновано: пропущены шаги" },
  { line: "Ответ: $12$ кг", mark: "−1", note: "Это овёс, а спрашивали пшеницу" },
];

const history = (log: Turn[]) =>
  log.flatMap((t): Message[] => {
    const reply = t.model ? (t.model.error ? "" : t.model.text) : t.win ? "Верно!" : t.reply.join("\n");
    return reply ? [{ role: "user", content: t.text }, { role: "assistant", content: reply }] : [];
  });

export default function Chat() {
  const [step, setStep] = useState<StepId>();
  const [log, setLog] = useState<Turn[]>([]);
  const last = useRef<HTMLDivElement>(null);
  const add = (next: { step?: StepId; turn: Turn }) => {
    setStep(next.step);
    setLog([...log, next.turn]);
  };
  const busy = log.some((t) => t.model?.waiting);

  async function send(text: string) {
    const known = accept(step, text);
    if (known) return add(known);
    const index = log.length;
    setLog([...log, { text, reply: [], model: { text: "", waiting: true } }]);
    const update = (change: Partial<Reply>) =>
      setLog((all) => all.map((t, i) => (i === index ? { ...t, model: { ...t.model!, ...change } } : t)));
    try {
      await ask("lesson", [...history(log), { role: "user", content: text }], (answer) => update({ text: answer }));
      update({ waiting: false });
    } catch (e) {
      update({ waiting: false, error: (e as Error).message });
    }
  }

  // Braces matter: newer Chrome returns a promise here, and React would take it for a cleanup.
  useEffect(() => {
    last.current?.scrollIntoView({ block: "start" });
  }, [log.length]);

  return (
    <div className="screen">
      <Top subject="math"><Link href="/progress" className="link">К плану</Link></Top>
      <main className="scroll">
        <div className="log" role="log" aria-label="Переписка">
          <div className="reply">
            <p>Привет! Я посмотрел твой пробник. По теме «Уравнения и системы» ты можешь потерять <b className="strong">7 баллов</b> из 12. Квадратное уравнение решено верно, а вот два пробела:</p>
            <div className="gap">
              <div className="split"><span className="strong">Задачи на системы уравнений</span><span className="bad medium">−3 балла</span></div>
              <p>В задании 9 система составлена верно, но решение не доведено до конца. Вот мои пометки:</p>
              <div className="sheet" role="group" aria-label="Твоё решение задания 9 с пометками">
                <div className="split strong"><span>Задание 9</span><span>2 из 5</span></div>
                <ul>
                  {SHEET.map(({ line, mark, note }) => (
                    <li key={line} className="written">
                      <span><span className={mark === "−1" ? "flag" : undefined}><Rich>{line}</Rich></span></span>
                      {mark && <span className={`mark ${mark === "✓" ? "good" : "bad"}`}><b>{mark}</b><span>{note}</span></span>}
                    </li>
                  ))}
                </ul>
              </div>
              <Book href="https://www.eduresurse.gov.md/resource/matematika-ucebnik-dlia-8-go-klassa/preview#page=50">Учебник, 8 класс, § 2, с. 49</Book>
            </div>
            <div className="gap">
              <div className="split"><span className="strong">Неравенства</span><span className="bad medium">−4 балла</span></div>
              <p>В задании 6 ошибка при переносе слагаемых.</p>
              <Book href="https://www.eduresurse.gov.md/resource/matematica-manual-pentru-clasa-a-7-a/preview#page=92">Учебник, 7 класс, § 5, с. 91 (на румынском)</Book>
            </div>
            <p className="medium">Прочитай параграф или давай разберём вместе. С чего начнём?</p>
            <div className="options">
              {OPENERS.map((o) => <button key={o.step} className="option" disabled={busy} onClick={() => add(o)}>{o.turn.text}</button>)}
            </div>
          </div>
          {log.map((t, i) => (
            <div key={i} ref={i === log.length - 1 ? last : undefined} className="stack" style={{ gap: 22 }}>
              <p className="mine">{t.text}</p>
              <div className="reply">
                {t.reply.map((p) => <p key={p}><Rich>{p}</Rich></p>)}
                {t.model && <ModelReply reply={t.model} />}
                {t.win && (
                  <div className="gap" style={{ gap: 14, alignItems: "flex-start", padding: 20 }}>
                    <p><b className="strong good">Верно!</b> Теперь ты можешь потерять <b className="strong">21 балл вместо 22</b>.</p>
                    <p>Создай аккаунт, чтобы не потерять результат и продолжить с этого места.</p>
                    <Link href="/login" className="button">Сохранить прогресс</Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
      <div className="dock">
        <Composer label="Сообщение" placeholder="Напиши ответ или вопрос" busy={busy} onSend={send} />
      </div>
    </div>
  );
}

function Book({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener" style={{ alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center" }}>{children}</a>;
}
