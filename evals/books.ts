// npm run eval:books: checks that the textbook search finds the right pages.
import { DatabaseSync } from "node:sqlite";
import { findPages } from "../lib/books.ts";
import { embed } from "../lib/embed.ts";

// Right pages were marked by us from the textbooks before the search was tuned. "8:10" is page 10 of the 8th grade book.
const CASES: [question: string, pages: string][] = [
  ["Numere reale", "8:4 8:5 8:6 8:7 8:10 8:11 9:4 9:5 9:6 9:7 9:9 9:10"],
  ["Procente", "9:107 9:108 9:109 9:110 9:111"],
  ["Puteri și radicali", "9:13 9:14 9:15 8:14 8:15 8:16 8:19 8:20 8:21 8:22"],
  ["Ecuații de gradul II", "8:88 8:89 8:90 8:91 8:92 8:93 8:94 9:67 9:68"],
  ["Sisteme de ecuații", "8:49 8:50 8:51 8:52 8:53 8:54 8:55 9:74 9:75 9:76"],
  ["Inecuații", "8:58 8:59 8:60 8:61 9:84 9:85 9:86 9:87 9:88"],
  ["Rapoarte algebrice", "9:20 9:21 9:23 9:24 9:25 9:26 9:28"],
  ["Funcția de gradul I", "8:72 8:73 8:74 8:75"],
  ["Funcția de gradul II", "9:42 9:43 9:44 9:45 9:46 9:47 9:48 9:49 9:50 9:51 9:52 9:53 9:54"],
  ["Triunghiuri", "8:108 8:109 8:110 8:137 8:138 8:139 9:133"],
  ["Triunghiul dreptunghic", "8:143 8:144 8:145 8:147 8:148 8:150 8:151"],
  ["Cercul", "9:118 9:119 9:120 9:121 9:124 9:125 8:111"],
  ["Volumul corpurilor", "9:144 9:145 9:150 9:152 9:157 9:158 9:159 9:163 9:164 9:167"],
  ["cum aflu volumul sferei", "9:167"],
  ["formula volumului cilindrului", "9:158 9:159"],
  ["de ce se schimbă semnul inecuației când împart la minus", "9:85 8:60 8:61"],
  ["ce este DVA", "9:21 9:22 9:23 8:46"],
  ["cum simplific o fracție cu x", "9:23 9:24"],
  ["formula discriminantului", "8:94 8:93 9:67 9:68"],
  ["teorema lui viete", "8:97 8:98 9:69"],
  ["metoda substituției", "8:53 9:76"],
  ["cum rezolv sistemul prin adunare", "8:53 8:54 9:76"],
  ["putere cu exponent negativ", "8:15 8:16 9:14 9:15"],
  ["cum scot factorul de sub radical", "8:21 8:22 9:13"],
  ["raționalizarea numitorului", "9:14"],
  ["vârful parabolei", "9:49 9:50 9:51 9:52 9:53 9:54"],
  ["teorema lui pitagora", "8:147 8:148"],
  ["ce este sinus și cosinus", "8:150 8:151"],
  ["aria triunghiului", "9:133"],
  ["unghi înscris", "9:125 9:126"],
  ["tangenta la cerc", "9:120 9:121"],
  ["formule de calcul prescurtat", "8:31 8:32 8:33 8:34"],
  ["cum aflu probabilitatea", "9:101 9:102 9:103"],
  ["triunghiuri asemenea", "8:137 8:138 8:139"],
  ["graficul funcției liniare", "8:72 8:73 8:74 8:75"],
  ["cine a câștigat campionatul mondial de fotbal", ""],
];

// Added after the first tuning, to see how it does on questions it was not tuned to.
const FRESH: typeof CASES = [
  ["cum rezolv o ecuație pătratică", "8:88 8:89 8:90 8:91 8:92 8:93 8:94 8:96 9:67 9:68"],
  ["ecuație liniară", "8:45 8:46 8:47 9:63 9:64 9:65"],
  ["inecuații pătratice", "9:90 9:91 9:92 9:93 9:94"],
  ["aria discului", "9:135"],
  ["lungimea cercului", "9:135"],
  ["volumul conului", "9:162 9:163 9:164"],
  ["progresia aritmetică", "8:81 8:82 8:83"],
  ["cum desfac parantezele", "8:28"],
  ["descompunere în factori", "8:36 8:37 8:38 8:100 8:28"],
  ["proprietățile paralelogramului", "8:123 8:124"],
  ["linia mijlocie a trapezului", "8:126 8:127"],
  ["dobânda compusă bancă", "9:107 9:108 9:109 9:110 9:111"],
  ["modulul unui număr", "8:6 9:7"],
  ["adunarea rapoartelor algebrice", "9:25"],
  ["aria totală a piramidei", "9:149 9:150 9:151 9:152"],
  ["unghi la centru", "9:124 9:125"],
  ["ce vreme este mâine", ""],
  ["câți ani are președintele", ""],
];

// Pupils' own words, not the textbook's. Pages were marked before the first run with embeddings.
const OWN_WORDS: typeof CASES = [
  ["câtă vopsea trebuie pentru un cilindru", "9:157 9:158 9:159"],
  ["cum aflu latura opusă unghiului drept", "8:147 8:148"],
  ["unde este cel mai jos punct al parabolei", "9:49 9:50 9:51 9:52 9:53 9:54"],
  ["câte soluții are ecuația dacă delta este mai mic ca zero", "8:93 8:94 9:67 9:68"],
  ["cum calculez reducerea la magazin", "9:107 9:108 9:109 9:110 9:111"],
  ["patrulater cu laturile opuse paralele", "8:123 8:124 8:125"],
  ["triunghiuri de aceeași formă dar de mărimi diferite", "8:137 8:138 8:139"],
  ["ce șanse am să scot o bilă roșie", "9:101 9:102 9:103"],
  ["cum scap de radicalul de jos din fracție", "9:14"],
  ["când o fracție cu x nu are sens", "9:20 9:21 9:22 9:23"],
  ["cum rezolv deodată două ecuații cu x și y", "8:49 8:50 8:51 8:52 8:53 8:54 8:55 9:74 9:75 9:76"],
  ["dreapta care atinge cercul într-un singur punct", "9:120 9:121"],
  ["câtă apă încape într-un con", "9:162 9:163 9:164"],
  ["cum înmulțesc aceleași litere cu puteri diferite", "8:14 8:15 8:16 9:14 9:15"],
  ["un șir de numere unde se adaugă mereu același număr", "8:81 8:82 8:83"],
  ["scrie o compunere despre toamnă", ""],
  ["cât costă un iphone", ""],
  ["cine a fost ștefan cel mare", ""],
];

// Pages were marked from the contents pages before the first run.
const HISTORY: typeof CASES = [
  ["Conferința de pace de la Paris", "9:26 9:27 9:28 9:29 9:25"],
  ["Marea Unire din 1918", "9:21 9:22 9:23 9:24 9:25"],
  ["Cultura și știința", "9:73 9:74 9:75 9:76 9:194 9:195 9:196 9:197 9:198 9:199 9:200"],
  ["Al Doilea Război Mondial", "9:104 9:105 9:106 9:107 9:108 9:109 9:110 9:111"],
  ["Marea Criză Economică", "9:32 9:33 9:34 9:35 9:38 9:39 9:42 9:62"],
  ["Deportările și foametea din RSSM", "9:148 9:149 9:150 9:151"],
  ["Războiul Rece", "9:124 9:125 9:126 9:127 9:128"],
  ["Republica Moldova", "9:172 9:173 9:174 9:175 9:180 9:181 9:182 9:183 9:184"],
  ["România interbelică", "9:61 9:62 9:63 9:64 9:65"],
  ["planul marshall", "9:124 9:125 9:126 9:129 9:119 9:120"],
  ["când a devenit moldova independentă", "9:172 9:173 9:174 9:175"],
  ["ce este sfatul țării", "9:17 9:18 9:19 9:20"],
  ["pactul ribbentrop molotov", "9:92 9:93 9:94"],
  ["câți oameni au murit de foame după război", "9:148 9:149 9:150"],
  ["new deal roosevelt", "9:32 9:33 9:34"],
  ["cum a ajuns hitler la putere", "9:40 9:41 9:42 9:43"],
  ["tratatul de la trianon", "9:26 9:27 9:28 9:29"],
  ["războiul de pe nistru", "9:176 9:177 9:178 9:179"],
  ["de ce a fost creată onu", "9:124 9:125 9:126"],
  ["holocaust", "9:114 9:115 9:116 9:117 9:118"],
  ["ceaușescu", "9:162 9:163 9:164 9:165 9:168 9:169 9:170 9:171"],
  ["uniunea europeană", "9:188 9:189 9:190 9:191"],
  ["cum coc o plăcintă", ""],
  ["formula discriminantului", ""],
];
const ROMANIAN: typeof CASES = [
  ["Sinonime și antonime", "9:60 9:61 9:62 9:63"],
  ["Singular și plural", "8:10 8:15 8:28 8:67 8:125 8:155 9:76 9:77"],
  ["Dialog", "8:48 8:49 8:50 8:51 8:52 8:53 8:107 8:108 8:109 9:38 9:39"],
  ["Eseu", "9:99 9:100 8:111"],
  ["Portretul personajului", "9:64 9:65 8:87 8:68 8:79 8:40 8:38"],
  ["Ortografie și punctuație", "8:109 8:110 8:134 8:135 8:136 8:137 8:138 8:139 9:14 9:15"],
  ["cum scriu un eseu", "9:99 9:100 8:111"],
  ["antonime", "9:60 9:61 9:62 9:63"],
  ["virgula în propoziție", "8:109 8:110"],
  ["genul și numărul adjectivelor", "8:84 8:85 8:86 8:87 8:88"],
  ["cazul genitiv", "8:13 8:14 8:15 8:16 8:140 8:141 8:142 8:143 8:144 8:145"],
  ["timpul viitor", "8:122 8:123 8:124 8:125 8:126 8:127"],
  ["perfectul compus", "8:128 8:129 8:130 8:131 8:132 8:133"],
  ["cum scriu o invitație", "8:101 8:102 8:103 8:104 8:105"],
  ["numeralul", "8:54 8:55 8:56 8:57 8:58 8:59 8:60"],
  ["pronumele posesiv", "8:94 8:95 8:96 8:97 8:98 8:99"],
  ["cum scriu un CV", "9:64 9:65 9:66"],
  ["rezumat", "9:179"],
  ["formula discriminantului", ""],
  ["cum coc o plăcintă", ""],
];

const db = new DatabaseSync("profu.db", { readOnly: true });
for (const [name, cases] of Object.entries({ first: CASES, fresh: FRESH, "own words": OWN_WORDS, history: HISTORY, romanian: ROMANIAN })) {
  let best = 0, any = 0, shown = 0, good = 0;
  const bad: string[] = [];
  for (const [question, want] of cases) {
    const right = want ? want.split(" ") : [];
    const pages = findPages(db, name === "history" ? "hist" : name === "romanian" ? "rom" : "math", question, await embed("query", question)).map((p) => `${p.book.slice(-1)}:${p.page}`);
    const hits = pages.filter((p) => right.includes(p)).length;
    shown += pages.length; good += hits;
    if (want ? right.includes(pages[0]) : !pages.length) best++;
    if (want ? hits : !pages.length) any++;
    else bad.push(`  - ${question}: ${pages.join(" ") || "nothing"}`);
  }
  console.log(`${name}: right page first ${best}/${cases.length}, among the notes ${any}/${cases.length}; right notes ${good} of ${shown}`);
  if (bad.length) console.log(bad.join("\n"));
}
process.exit(); // the model keeps the process alive
