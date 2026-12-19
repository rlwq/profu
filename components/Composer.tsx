"use client";

import { useState } from "react";

type Props = { label: string; placeholder: string; busy?: boolean; onSend: (text: string) => void };

export function Composer({ label, placeholder, busy, onSend }: Props) {
  const [draft, setDraft] = useState("");
  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        const text = draft.trim();
        if (!text || busy) return;
        setDraft("");
        onSend(text);
      }}
    >
      <input aria-label={label} placeholder={placeholder} value={draft} onChange={(e) => setDraft(e.target.value)} />
      <button type="submit" aria-label="Отправить" disabled={busy}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </form>
  );
}
