"use client";

import Link from "next/link";
import { useState } from "react";

export function AccountMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="link account" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden="true">{name[0]}</span>{name}
      </button>
      {open && (
        <div className="menu">
          <div className="small muted">Прогресс сохранён</div>
          <Link href="/" className="link">Выйти</Link>
        </div>
      )}
    </>
  );
}
