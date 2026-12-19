import katex from "katex";

/** Text with LaTeX between dollar signs and **bold**. Copes with an answer that is still being written. */
export function Rich({ children }: { children: string }) {
  const parts = children.replace(/\\[[\]()]|\$\$/g, "$").split("$");
  return parts.map((part, i) => {
    if (i % 2 === 0) return part.split("**").map((t, j) => (j % 2 ? <b key={`${i}-${j}`} className="strong">{t}</b> : t));
    if (i === parts.length - 1) return part; // the closing dollar has not arrived yet
    return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(part.trim(), { throwOnError: false }) }} />;
  });
}
