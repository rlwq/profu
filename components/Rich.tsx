import katex from "katex";

/** Text where everything between dollar signs is a LaTeX formula. */
export function Rich({ children }: { children: string }) {
  return children.split("$").map((part, i) =>
    i % 2 ? (
      <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(part, { throwOnError: false }) }} />
    ) : (
      part
    ),
  );
}
