// State exam in Romanian for schools taught in Russian ("alolingvi"), main session.
// Wording and marking schemes: ance.gov.md. Topics are ours.
import sources from "./sources.json" with { type: "json" };
import type { Exam, Source, Step, Task } from "./types.ts";

const s = (points: number, text: string, rule?: string): Step => ({ points, text, rule });
const each = (items: string[], rule?: string): Step[] => items.map((t) => s(1, t, rule));
const DEVELOPED = "Enunțul este dezvoltat dacă are subiect, predicat și minimum încă o parte de propoziție.";
const NO_FIXES = "Nu se admit corectări în cuvintele modificate. Greșelile comise în cuvintele care nu trebuie modificate se calculează la greșelile pe întreaga lucrare.";
const WORD_FORM = "Dacă elevul a identificat corect cuvântul, dar l-a scris la altă formă decât cea inițială, este penalizat doar la corectitudine, nu și la conținut. Nu se admit corectări.";

const dialogue: Step[] = [
  s(2, "Lexic variat, care corespunde temei", "Se acordă integral, 2 p. sau 0 p."),
  s(4, "Replici complete", "Se acordă integral: 4 p. pentru 6 replici, 3 p. pentru 5 replici. Nu se acceptă replicile care conțin doar un cuvânt (Da. Desigur)."),
];
const essay: Step[] = [
  ...each(["Explică ce înseamnă pentru el tema", "Argumentează cu un exemplu", "Formulează o concluzie"]),
  s(2, "Coerență", "2 p. pentru coerență deplină, 1 p. pentru coerență parțială, 0 p. pentru lipsă de coerență."),
  s(4, "Volumul textului", "Integral: 4 p. pentru 8 enunțuri, 3 p. pentru 6-7 enunțuri."),
];
const correctness = (note?: string): Task => ({
  number: 11, topic: "Ortografie și punctuație", points: 7, text: "Corectitudine", whole: true, answer: "Se apreciază corectitudinea exprimării în întreaga lucrare.",
  steps: [s(7, "Greșeli ortografice și de punctuație în întreaga lucrare", "0-3 greșeli: 7 p.; 4-7: 6 p.; 8-11: 5 p.; 12-15: 4 p.; 16-19: 3 p.; 20-23: 2 p.; 24-27: 1 p. Dacă elevul a realizat 50% din volumul indicat, i se acordă 50% din punctajul prevăzut pentru corectitudine.")],
  note,
});
const HALF = "De exemplu, 50% constituie 3,5 puncte, se acordă 4 p., în folosul elevului.";
const base = { subject: "rom", minutes: 120, points: 50, language: "ro" } as const;
const rules = () => ["Se acceptă și alte variante adecvate."];
const from = ["text"];

export const ROM: Exam[] = [
  {
    ...base, year: 2026, date: "2026-06-15", rules: rules(), sources: sources["rom-2026"] as Source[],
    tasks: [
      { number: 1, topic: "Înțelegerea textului", points: 3, sources: from,
        text: "Completează enunțurile, folosind textul.\na. Proprietarul bărcii ___\nb. Meșterul ___\nc. Bucuria ___",
        answer: "a) ...a invitat un meșter să vopsească barca. b) ...a renovat barca cu responsabilitate. c) ...tatei era mare, copiii erau în siguranță.",
        steps: each(["Enunțul a este completat corect", "Enunțul b este completat corect", "Enunțul c este completat corect"]) },
      { number: 2, topic: "Sinonime și antonime", points: 4, sources: from,
        text: "Scrie, pentru cuvintele date, câte un sinonim, un antonim la forma inițială. Atenție: Nu se admit corectări.\nSinonime: a repara, a plăti\nAntonime: mic, a se întoarce",
        answer: "Sinonime: a repara – a renova, a vopsi, a face; a plăti – a achita, a da bani. Antonime: mic – mare, enorm, uriaș; a se întoarce – a se duce, a merge, a pleca.",
        steps: each(["Sinonim pentru „a repara”", "Sinonim pentru „a plăti”", "Antonim pentru „mic”", "Antonim pentru „a se întoarce”"], WORD_FORM) },
      { number: 3, topic: "Sensul cuvintelor", points: 2, text: "Scrie câte un enunț dezvoltat cu fiecare cuvânt: (1) a vedea; (2) a se vedea.",
        answer: "Enunțuri logice, dezvoltate, adecvate sarcinii.", steps: each(["Enunț logic, dezvoltat, cu „a vedea”", "Enunț logic, dezvoltat, cu „a se vedea”"], DEVELOPED) },
      { number: 4, topic: "Întrebări", points: 4, sources: from,
        text: "Adresează-i meșterului 4 întrebări. Poți folosi cuvintele dumneavoastră sau vă/ v-.\nCine ___\nCe ___\nDe ce ___\nCum credeți ___",
        answer: "Întrebări directe, adresate meșterului.", steps: each(["Întrebare adecvată cu „Cine”", "Întrebare adecvată cu „Ce”", "Întrebare adecvată cu „De ce”", "Întrebare adecvată cu „Cum credeți”"]) },
      { number: 5, topic: "Portretul personajului", points: 3, sources: from, text: "Realizează portretul moral al proprietarului bărcii în trei enunțuri argumentate.",
        answer: "O compoziție conformă sarcinii, despre proprietarul bărcii.", steps: each(["Primul enunț logic, argumentat", "Al doilea enunț logic, argumentat", "Al treilea enunț logic, argumentat"]) },
      { number: 6, topic: "Înțelegerea textului", points: 2, sources: from, text: "Formulează două concluzii în baza textului citit.",
        answer: "Concluzii adecvate, logice, incluse fie într-un enunț, fie în două.", steps: each(["Prima concluzie adecvată", "A doua concluzie adecvată"]) },
      { number: 7, topic: "Singular și plural", points: 5,
        text: "Pune cuvântul **băieții** la singular și rescrie enunțul, realizând modificările necesare. Atenție! Nu se permit corectări.\nMergând spre casă, băieții, veseli și mulțumiți, au mers la o terasă și au băut ceai.",
        answer: "Mergând spre casă, băiatul, vesel și mulțumit, a mers la o terasă și a băut ceai.",
        steps: each(["băieții → băiatul", "veseli → vesel", "mulțumiți → mulțumit", "au mers → a mers", "au băut → a băut"], NO_FIXES) },
      { number: 8, topic: "Dialog", points: 6,
        text: "Continuă dialogul cu șase replici complete. Nu folosi replici de tipul: Bună ziua! La revedere! Respectă tema.\n– Victoria, vreau să organizăm acțiuni ecologice în satul/orașul nostru. Vrei să participi și tu?",
        answer: "Un dialog adecvat începutului dat și temei.", steps: dialogue, note: "Se evaluează dialogul în întregime, nu fiecare replică în parte. Lexic variat: nu mai puțin de 4-5 cuvinte care corespund temei." },
      { number: 9, topic: "Felicitare", points: 5,
        text: "Scrie, în numele colegilor, o felicitare adresată Crinei Mogorean din Chișinău cu ocazia obținerii medaliei de bronz la Olimpiada Internațională de Chimie. Utilizează urări deosebite. Respectă rigorile de aranjare a textului în pagină.",
        answer: "O felicitare care respectă condiția.",
        steps: [s(1, "Formula de adresare și cea de încheiere", "Dacă elevul scrie doar una dintre ele, se acordă 0 p."), s(1, "Este indicată ocazia"), s(2, "Urarea", "2 p. pentru o urare deosebită, 1 p. pentru una simplă."), s(1, "Așezarea corectă a textului în pagină")] },
      { number: 10, topic: "Eseu", points: 9,
        text: "Scrie, în opt enunțuri, un eseu, pornind de la afirmația lui Nicolae Labiș: „Învățătura este o comoară pe care nimeni nu ți-o poate lua”.\nRespectă condițiile:\n– explică ce înseamnă pentru tine învățătura/ cunoștințele;\n– argumentează cu un exemplu din literatura română (Nicolae Dabija. „Rege între filozofi, filozof între regi”) sau din viață;\n– formulează o concluzie.",
        answer: "Un text coerent ce respectă condiția.", steps: essay, note: "Se verifică doar 8 enunțuri." },
      correctness(HALF),
    ],
  },
  {
    ...base, year: 2025, date: "2025-06-12", rules: rules(), sources: sources["rom-2025"] as Source[],
    tasks: [
      { number: 1, topic: "Înțelegerea textului", points: 3, sources: from,
        text: "Completează enunțurile, folosind textul.\na. Mihai Eminescu ___\nb. Talentul deosebit ___\nc. Pasiunile ___",
        answer: "a) ...avea o carismă extraordinară. b) ...îi permitea să cunoască diferite limbi. / ...era și vocea sa de aur. c) ...erau fotbalul și înotul practicate cu multă iscusință.",
        steps: each(["Enunțul a este completat corect", "Enunțul b este completat corect", "Enunțul c este completat corect"]) },
      { number: 2, topic: "Sinonime și antonime", points: 4, sources: from,
        text: "Scrie, pentru cuvintele date, câte un sinonim, un antonim la forma inițială. Atenție: Nu se admit corectări.\nSinonime: a ști, voce\nAntonime: oricând, simpatie",
        answer: "Sinonime: a ști – a cunoaște, a pricepe, a înțelege; voce – glas. Antonime: oricând – nicicând, niciodată; simpatie – antipatie, repulsie, ostilitate.",
        steps: each(["Sinonim pentru „a ști”", "Sinonim pentru „voce”", "Antonim pentru „oricând”", "Antonim pentru „simpatie”"], WORD_FORM) },
      { number: 3, topic: "Sensul cuvintelor", points: 2, text: "Scrie câte un enunț dezvoltat cu fiecare cuvânt: (1) a cunoaște; (2) a se cunoaște.",
        answer: "Enunțuri logice, dezvoltate, adecvate sarcinii.", steps: each(["Enunț logic, dezvoltat, cu „a cunoaște”", "Enunț logic, dezvoltat, cu „a se cunoaște”"], DEVELOPED) },
      { number: 4, topic: "Întrebări", points: 4, sources: from,
        text: "Adresează-i surorii Aglae patru întrebări directe despre Mihai.\nCe fel de ___\nCâte ___\nCum ___\nCum credeți ___",
        answer: "Întrebări directe, adresate surorii Aglae.", steps: each(["Întrebare adecvată cu „Ce fel de”", "Întrebare adecvată cu „Câte”", "Întrebare adecvată cu „Cum”", "Întrebare adecvată cu „Cum credeți”"]) },
      { number: 5, topic: "Înțelegerea textului", points: 2, sources: from, text: "Formulează două concluzii în baza textului citit.",
        answer: "Concluzii adecvate, logice, incluse fie într-un enunț, fie în două.", steps: each(["Prima concluzie adecvată", "A doua concluzie adecvată"]) },
      { number: 6, topic: "Portretul personajului", points: 3, sources: from, text: "Caracterizează-l pe Eminescu în trei enunțuri argumentate.",
        answer: "O compoziție corespunzătoare sarcinii, despre Eminescu.", steps: each(["Primul enunț logic, argumentat", "Al doilea enunț logic, argumentat", "Al treilea enunț logic, argumentat"]) },
      { number: 7, topic: "Singular și plural", points: 5,
        text: "Pune cuvântul **poeții** la singular și rescrie enunțul, realizând modificările necesare. Atenție: nu se permit corectări.\nCântând foarte frumos, poeții noștri erau blânzi și răspândeau multă căldură.",
        answer: "Cântând foarte frumos, poetul nostru era blând și răspândea multă căldură.",
        steps: each(["poeții → poetul", "noștri → nostru", "erau → era", "blânzi → blând", "răspândeau → răspândea"], NO_FIXES) },
      { number: 8, topic: "Dialog", points: 6,
        text: "Continuă dialogul cu șase replici complete. Nu folosi replici de tipul: Bună ziua! La revedere! Respectă tema.\n– Mihaela, știu că duminica trecută ai fost cu părinții într-o călătorie prin Moldova. Unde ați fost voi, ce ați vizitat?",
        answer: "Un dialog adecvat începutului dat și temei.", steps: dialogue, note: "Se evaluează dialogul în întregime, nu fiecare replică în parte." },
      { number: 9, topic: "Felicitare", points: 5,
        text: "Scrie, în numele colegilor, o felicitare adresată tinerilor inventatori, G. Toma și V. Ostalep cu ocazia obținerii medaliei de aur și a bursei de 20.000 de dolari la concursul internațional Genius Olympiad - SUA, 2024. Respectă rigorile de aranjare a textului în pagină.",
        answer: "O felicitare care respectă condiția.",
        steps: [...each(["Formula de adresare", "Formula de încheiere", "Urările", "Semnătura"]), s(1, "Așezarea corectă a textului în pagină")] },
      { number: 10, topic: "Eseu", points: 9,
        text: "Scrie, în opt enunțuri, un eseu, pornind de la afirmația: **Bunătatea este cea mai frumoasă floare.**\nRespectă condițiile:\n– explică ce înseamnă pentru tine bunătatea;\n– argumentează cu un exemplu din literatura română (Ion Druță, Nicolae Dabija ș.a.);\n– formulează o concluzie.",
        answer: "Un text coerent ce respectă condiția.", steps: essay },
      correctness(HALF),
    ],
  },
  {
    ...base, year: 2024, date: "2024-06-03", rules: rules(), sources: sources["rom-2024"] as Source[],
    tasks: [
      { number: 1, topic: "Înțelegerea textului", points: 3, sources: from,
        text: "Completează enunțurile în baza textului.\na. Bărbatul ___\nb. Socrate ___\nc. Filtrele ___",
        answer: "a) ...a venit la Socrate să-i povestească despre un prieten. b) ...i-a propus bărbatului să treacă un test. c) ...au demonstrat inutilitatea informației.",
        steps: each(["Enunțul a este completat corect", "Enunțul b este completat corect", "Enunțul c este completat corect"]) },
      { number: 2, topic: "Sinonime și antonime", points: 4, sources: from,
        text: "Scrie, pentru cuvintele date, câte:\nun sinonim: într-o zi, util\nun antonim: adevărat, prieten",
        answer: "Sinonime: într-o zi – odată, cândva; util – folositor. Antonime: adevărat – fals, neveridic, falsificat, neadevărat; prieten – dușman, inamic.",
        steps: each(["Sinonim pentru „într-o zi”", "Sinonim pentru „util”", "Antonim pentru „adevărat”", "Antonim pentru „prieten”"]) },
      { number: 3, topic: "Sensul cuvintelor", points: 2, text: "Scrie două enunțuri în care cuvântul **bun** să aibă sensuri diferite.",
        answer: "Enunțuri logice, adecvate sarcinii.", steps: each(["Primul enunț logic cu „bun”", "Al doilea enunț logic, cu alt sens al cuvântului „bun”"]) },
      { number: 4, topic: "Întrebări", points: 4, sources: from, text: "Adresează-i bărbatului patru întrebări.\nCu ___\nDe ce ___\nCum ___\nCum credeți ___",
        answer: "Întrebări directe, adresate bărbatului.", steps: each(["Întrebare directă cu „Cu”", "Întrebare directă cu „De ce”", "Întrebare directă cu „Cum”", "Întrebare directă cu „Cum credeți”"]) },
      { number: 5, topic: "Portretul personajului", points: 3, sources: from, text: "Caracterizează-l pe Socrate în trei enunțuri argumentate.",
        answer: "O compoziție corespunzătoare sarcinii.", steps: each(["Primul enunț logic, argumentat", "Al doilea enunț logic, argumentat", "Al treilea enunț logic, argumentat"]) },
      { number: 6, topic: "Înțelegerea textului", points: 2, sources: from, text: "Formulează două concluzii în baza textului citit.",
        answer: "Concluzii logice, incluse fie într-un enunț, fie în două.", steps: each(["Prima concluzie adecvată", "A doua concluzie adecvată"]) },
      { number: 7, topic: "Singular și plural", points: 5,
        text: "Pune cuvântul **filtru** la numărul plural și rescrie enunțul, realizând modificările necesare.\nAcest filtru propus de către Socrate a fost foarte neobișnuit.",
        answer: "Aceste filtre propuse de către Socrate au fost foarte neobișnuite.",
        steps: each(["Acest → Aceste", "filtru → filtre", "propus → propuse", "a fost → au fost", "neobișnuit → neobișnuite"], NO_FIXES) },
      { number: 8, topic: "Dialog", points: 6,
        text: "Continuă dialogul cu șase replici complete. Nu folosi replici de tipul: Bună ziua! La revedere! Respectă tema.\n– După părerea mea, ocrotirea naturii este datoria fiecărui om. Dar ce crezi tu, Amelia?",
        answer: "Un dialog adecvat începutului dat și temei.",
        steps: each(["Replica 1", "Replica 2", "Replica 3", "Replica 4", "Replica 5", "Replica 6"].map((t) => `${t}: completă, adecvată cerinței`), "Nu se acordă puncte pentru replicile care conțin doar un cuvânt (Da. Bine. Mulțumesc).") },
      { number: 9, topic: "Felicitare", points: 5,
        text: "Scrie, în numele admiratorilor, o felicitare adresată luptătoarei Anastasia Nichita cu ocazia obținerii titlului de campioană europeană. Respectă rigorile de aranjare a textului în pagină.",
        answer: "O felicitare care respectă condiția.",
        steps: each(["Formula de adresare", "Evenimentul", "Urările", "Formula de încheiere", "Așezarea corectă a textului în pagină"]) },
      { number: 10, topic: "Eseu", points: 9,
        text: "Scrie, în opt enunțuri, un eseu, pornind de la versurile Emiliei Plugaru:\nLimba mea română\nE floare preafrumoasă,\nCe-și are rădăcina,\nAici, la mine-acasă.\nRespectă condițiile:\n– explică ce înseamnă pentru tine limba română;\n– argumentează cu un exemplu din literatura română (Alexei Mateevici, Grigore Vieru etc.);\n– formulează o concluzie.",
        answer: "Un text coerent ce respectă condiția.", steps: essay },
      correctness(),
    ],
  },
];
