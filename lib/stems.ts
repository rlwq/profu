// Turns Russian and Romanian text into word stems, the same way for the textbook and for the question.
const STOP = new Set(("и в во на не что как к ко по из за от до для с со о об у а но или то это если где когда какой какая какие каких ли же бы "
  + "мне меня я ты он она они мы вы его ее их при так чтобы надо нужно можно есть быть был тема тему теме объясни объяснить покажи найти найди "
  + "такое такой такая почему зачем сколько чем чему учебник учебнике страница понять понимаю помоги правило делать сделать").split(" "));
const ENDINGS = /(?:иями|ями|ами|иях|ого|его|ому|ему|ыми|ими|ях|ах|ию|ия|ие|ии|ий|ый|ой|ая|яя|ое|ее|ые|ых|их|ым|им|ом|ем|ев|ов|ей|ую|юю|ть|а|я|о|е|у|ю|ы|и|ь|й)$/;
// Vowels that drop out and words that pupils say differently from the textbook.
const SAME: Record<string, string> = { угол: "угл", корен: "корн", корне: "корн", дроб: "отношен", дробь: "отношен", шара: "шар", шару: "шар", шаров: "шар", круглы: "кругл" };

// "II степени" is one word for the search. Pupils call such equations квадратные, and those of the first degree линейные.
const degrees = (text: string) => text
  .replace(/(?<![a-zа-я])(i{1,2})\s+степен[а-я]*/g, (_, n) => (n === "i" ? " перваястепень " : " втораястепень "))
  .replace(/линейн[а-я]+(?=\s+(?:уравнен|неравенств|функц))/g, " перваястепень ")
  .replace(/квадрат(?:н|ичн)[а-я]+(?=\s+(?:уравнен|неравенств|функц))/g, " втораястепень ");

const RO_STOP = new Set("care din este sunt pentru prin sau mai cum sunt unei unui unor intr dintr printr acest aceasta aceste fost avea ale lui lor despre dupa sub pe cu de la si nu ce cand unde tema".split(" "));
const RO_ENDINGS = /(?:urilor|iilor|ilor|elor|ului|urile|iile|ile|ele|uri|lor|lui|iei|ul|ea|ii|ia|ie|le|ei|a|e|i|u)$/;
// Pupils often type Romanian without diacritics.
const romanian = (text: string) => (text.normalize("NFD").replace(/\p{M}/gu, "").match(/(?<![a-z])[a-z]{3,}(?![a-z])/g) ?? []).filter((w) => !RO_STOP.has(w)).map((w) => {
  const end = w.match(RO_ENDINGS)?.[0] ?? "";
  return w.length - end.length >= 4 ? w.slice(0, w.length - end.length) : w;
});

export function stems(text: string): string[] {
  return [...russian(text), ...romanian(text.toLowerCase())];
}

function russian(text: string): string[] {
  return (degrees(text.toLowerCase().replaceAll("ё", "е")).match(/[а-я]{3,}|одз/g) ?? []).filter((w) => !STOP.has(w)).map((w) => {
    const end = w.match(ENDINGS)?.[0] ?? "";
    let stem = w.length - end.length >= 4 ? w.slice(0, w.length - end.length) : w.length >= 4 && /[аяоеуюыиьй]$/.test(w) ? w.slice(0, -1) : w;
    stem = stem.replace(/(ени|ени)$/, "ен");
    return SAME[stem] ?? stem;
  });
}
