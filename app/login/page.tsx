"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Top } from "@/components/Top";

export default function Login() {
  const router = useRouter();
  const [isNew, setIsNew] = useState(true);
  return (
    <div className="stack" style={{ minHeight: "100dvh" }}>
      <Top />
      <main className="login">
        <div className="stack" style={{ gap: 8 }}>
          <h1>{isNew ? "Сохрани свой прогресс" : "С возвращением"}</h1>
          <p className="muted">{isNew ? "Прогноз, пробники и разборы будут ждать тебя на любом устройстве." : "Войди, и продолжим с того же места."}</p>
        </div>
        {/* Mock-up: there are no accounts yet, so nothing typed here is sent or stored. */}
        <form className="stack" style={{ gap: 16 }} onSubmit={(e) => { e.preventDefault(); router.push("/progress"); }}>
          {isNew && <label>Имя<input className="field" autoComplete="off" /></label>}
          <label>Почта<input className="field" inputMode="email" autoComplete="off" /></label>
          <label>Пароль<input className="field" type="password" autoComplete="off" /></label>
          <button type="submit" className="button" style={{ marginTop: 4 }}>{isNew ? "Создать аккаунт" : "Войти"}</button>
        </form>
        <button className="swap" onClick={() => setIsNew(!isNew)}>{isNew ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Создать"}</button>
      </main>
    </div>
  );
}
