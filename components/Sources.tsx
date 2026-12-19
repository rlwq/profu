import type { PupilSource } from "@/lib/db";
import { Rich } from "./Rich";

/** Texts and pictures that the tasks below refer to. */
export function Sources({ sources }: { sources: PupilSource[] }) {
  return sources.map(({ label, text, image, origin }) => (
    <section key={label} className="source">
      {label === "text" ? origin && <h2>{origin}</h2> : <h2>Источник {label}</h2>}
      {text && <p><Rich>{text}</Rich></p>}
      {image && <img src={`/tasks/${image}`} alt={origin ?? `Источник ${label}`} />}
      {label !== "text" && text && origin && <p className="small muted">{origin}</p>}
    </section>
  ));
}
