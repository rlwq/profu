import type { SubjectId } from "@/lib/subjects";

const svg = { viewBox: "0 0 32 32", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** The big ones take their colours from the subject. */
export function SubjectIcon({ id }: { id: SubjectId }) {
  const line = { stroke: "var(--deep)", strokeWidth: 2 };
  return (
    <svg {...svg} className="subject-icon">
      {id === "math" ? (
        <>
          <rect x="5" y="2" width="22" height="28" rx="5" fill="var(--accent)" />
          <rect x="9" y="6" width="14" height="6" rx="2" fill="#fff" />
          <path d="M9.5 18h4M11.5 16v4M18.5 18h4M10 23.5l3 3M13 23.5l-3 3M18.5 24h4M18.5 26.5h4" {...line} />
        </>
      ) : id === "rom" ? (
        <>
          <path d="M16 8C12 5 7 4.500 2 6v19c5-1.500 10-1 14 2 4-3 9-3.500 14-2V6c-5-1.500-10-1-14 2Z" fill="var(--accent)" />
          <path d="M16 8v19M6 11.500c2.500-.4 4.500 0 6.500 1M6 16.500c2.500-.4 4.500 0 6.500 1M26 11.500c-2.500-.4-4.500 0-6.500 1M26 16.500c-2.500-.4-4.500 0-6.500 1" {...line} />
        </>
      ) : (
        <>
          <path d="M16 3 3 10v3h26v-3L16 3ZM3 25h26v4H3z" fill="var(--accent)" />
          <path d="M8 14v10M13.300 14v10M18.700 14v10M24 14v10" stroke="var(--deep)" strokeWidth="2.600" />
          <circle cx="16" cy="8.500" r="1.500" fill="var(--deep)" />
        </>
      )}
    </svg>
  );
}

export function NavIcon({ name }: { name: "home" | "exam" | "progress" }) {
  return (
    <svg {...svg} width="24" height="24">
      {name === "home" ? (
        <path d="M4 15 16 4l12 11v11a2 2 0 0 1-2 2h-6v-8h-8v8H6a2 2 0 0 1-2-2V15Z" fill="#78da50" />
      ) : name === "exam" ? (
        <>
          <circle cx="15" cy="17" r="12" fill="#ffa666" />
          <circle cx="15" cy="17" r="7.500" fill="#fff" />
          <circle cx="15" cy="17" r="3.500" fill="#a8481f" />
          <path d="M15 17 27 5M23 5v4h4" stroke="#a8481f" strokeWidth="2.500" />
        </>
      ) : (
        <>
          <rect x="4" y="17" width="6" height="11" rx="2" fill="#a9c2ff" />
          <rect x="13" y="11" width="6" height="17" rx="2" fill="#7299ff" />
          <rect x="22" y="4" width="6" height="24" rx="2" fill="#3f6cf4" />
        </>
      )}
    </svg>
  );
}

export function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#a3ee62" />
      <path d="M10 27h6v-5h6v-5h6M23 12h6v6" fill="none" stroke="#17332b" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
