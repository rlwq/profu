// Turns Romanian text into word stems, the same way for the textbook and for the question.
const STOP = new Set(("care din este sunt pentru prin sau mai cum sunt unei unui unor intr dintr printr acest aceasta aceste fost avea ale lui lor despre dupa sub pe cu de la si nu ce cand unde tema "
  + "explica arata gaseste gasi aflu afla calculez calcula fac rezolv imi vreau trebuie poti cat cate cati atunci daca the what how explain find topic and").split(" "));
const ENDINGS = /(?:urilor|iilor|ilor|elor|ului|urile|iile|ile|ele|uri|lor|lui|iei|ul|ea|ii|ia|ie|le|ei|a|e|i|u)$/;

// "Gradul II" is one word for the search. Pupils also say "pătratică" for it and "liniară" for the first degree.
const degrees = (text: string) => text
  .replace(/\bgrad(?:ul|ului)?\s+(?:al\s+)?(ii|i|doilea|intai)(?:lea)?\b/g, (_, n) => (n === "i" || n === "intai" ? " gradulunu " : " graduldoi "))
  .replace(/\bliniar[a-z]*/g, " gradulunu ").replace(/\bpatratic[a-z]*/g, " graduldoi ");

/** Pupils often type Romanian without diacritics, so they are dropped. */
export const stems = (text: string): string[] =>
  (degrees(text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")).match(/(?<![a-z])[a-z]{3,}(?![a-z])/g) ?? []).filter((w) => !STOP.has(w)).map((w) => {
    const end = w.match(ENDINGS)?.[0] ?? "";
    return w.length - end.length >= 4 ? w.slice(0, w.length - end.length) : w;
  });
