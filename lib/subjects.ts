export type SubjectId = "math" | "rom" | "hist";

export const SUBJECTS: { id: SubjectId; name: string; heading: string; hint: string }[] = [
  { id: "math", name: "Математика", heading: "Чем помочь с математикой?", hint: "Или просто спроси про задачу" },
  { id: "rom", name: "Румынский", heading: "Чем помочь с румынским?", hint: "Спроси или вставь свой текст" },
  { id: "hist", name: "История", heading: "Чем помочь с историей?", hint: "Спроси про событие или человека" },
];

export type Topic = {
  subject: SubjectId;
  q: string;
  a: string;
  ask: string;
  opts: string[];
  right: string;
  yes: string;
  no: string;
  figure?: "correction";
};

// Scripted example conversations, until the model is connected.
export const TOPICS: Record<string, Topic> = {
  text: { subject: 'rom', q: 'Проверь: Am cumpărat doi mere', figure: "correction", a: 'Măr среднего рода: un măr, но două mere. Doi ставим только с мужским родом, например doi frați.', ask: 'Как сказать «две тетради»?', opts: ['doi caiete', 'două caiete'], right: 'două caiete', yes: 'Верно! Caiet тоже среднего рода.', no: 'Нужно două caiete: caiet тоже среднего рода.' },
  art: { subject: 'rom', q: 'Когда carte, а когда cartea?', a: 'Carte это какая-то книга, а cartea это конкретная книга. Перед mea артикль тоже нужен: cartea mea.', ask: 'Как сказать «мой дом»?', opts: ['casă mea', 'casa mea'], right: 'casa mea', yes: 'Верно! Casă с артиклем превращается в casa.', no: 'Нужно casa mea: перед mea слову нужен артикль.' },
  verb: { subject: 'rom', q: 'Проспрягай глагол a merge', a: 'Eu merg, tu mergi, el merge, noi mergem, voi mergeți, ei merg.', ask: 'Noi ___ la școală.', opts: ['merge', 'mergem', 'merg'], right: 'mergem', yes: 'Верно! С noi глагол заканчивается на -em.', no: 'Нужно mergem: с noi глагол заканчивается на -em.' },
  vas: { subject: 'hist', q: 'Зачем нужна была Парижская мирная конференция?', a: 'Она началась в 1919 году, после Первой мировой войны. Страны-победительницы заключили мирные договоры и определили новые границы.', ask: 'С какой страной подписали Трианонский договор?', opts: ['Австрия', 'Венгрия', 'Болгария'], right: 'Венгрия', yes: 'Верно! Его подписали 4 июня 1920 года.', no: 'С Венгрией, 4 июня 1920 года.' },
  ind: { subject: 'hist', q: 'Когда Молдова стала независимой?', a: '27 августа 1991 года парламент принял Декларацию о независимости.', ask: 'Что отмечают 31 августа?', opts: ['День независимости', 'День румынского языка'], right: 'День румынского языка', yes: 'Верно! А День независимости отмечают 27 августа.', no: '31 августа это День румынского языка, а День независимости 27 августа.' },
  bog: { subject: 'hist', q: 'Что такое план Маршалла?', a: 'Это помощь США странам Европы после Второй мировой войны. На эти деньги восстанавливали экономику.', ask: 'Какая страна давала помощь?', opts: ['СССР', 'США'], right: 'США', yes: 'Верно! СССР от участия отказался.', no: 'Помощь давали США, а СССР от участия отказался.' }
};
