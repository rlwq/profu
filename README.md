# Profu

Приложение для девятиклассников Молдовы: по пробному экзамену находит темы, где ученик может потерять баллы, и разбирает с ним ошибки.

Проект для хакатона, задача «Sovereign AI on a budget». План: полностью открытая модель, которая работает на своём железе и без интернета.

## Что умеет

Интерфейс на английском, задания, баремы, учебники и комментарии к решениям на румынском.

1. Пробник по математике, румынскому или истории: настоящие экзамены 2024, 2025 и 2026 годов.
2. Разбор: баллы за каждый шаг официального барема и объяснение, за что они сняты.
3. План: темы по убыванию баллов, которые ученик может потерять.
4. Чат по теме: ничего не сочиняет, показывает страницу государственного учебника.
5. Тест по теме: задание с экзамена другого года. После него план пересчитывается.
6. Прогресс. Аккаунтов нет: браузер помнит, какие пробники и тесты в нём сдали, а ответы лежат в базе приложения без имени.

| Адрес | Экран |
|---|---|
| `/` | Главная и чат |
| `/exam` | Пробник |
| `/result/[id]` | Разбор пробника |
| `/result/[id]/plan` | План |
| `/test`, `/test/[id]` | Тест по теме и его разбор |
| `/progress` | Мой прогресс |

## Запуск

Нужен Node.js 24 или новее и `pdftotext` (`brew install poppler`).

```bash
npm install
cp .env.example .env.local
npm run seed
npm run books
npm run dev
```

`npm run seed` заполняет базу экзаменами, `npm run books` скачивает учебники и модель для поиска (это несколько минут). Откройте http://localhost:3000.

## Модель

Модель только проверяет решения. По умолчанию это Apertus 70B (`GRADE_MODEL_NAME`), полностью открытая модель, через [Public AI](https://platform.publicai.co). Ключ создаётся там же и вписывается в `.env.local` как `MODEL_API_KEY`. На домашнюю видеокарту она не влезает, модель поменьше для своего железа ещё предстоит подобрать. Поиск по учебникам уже работает локально.

Подойдёт любой сервер с API в стиле OpenAI, в том числе свой на `llama.cpp`: поменяйте `MODEL_BASE_URL`, `MODEL_NAME` и `GRADE_MODEL_NAME`.

## Источники

- Задания: [ance.gov.md](https://ance.gov.md), официальный румынский текст. Баремы по математике и истории переведены нами с официальных русских, учитель перевод ещё не проверял. Названия тем наши, учитель их ещё не проверял.
- Учебники: [eduresurse.gov.md](https://www.eduresurse.gov.md).

## Exams

`data/` holds nine state exams (maths, Romanian for Russian-language schools, history; main session, 2024 to 2026) with the marking schemes from [ance.gov.md](https://ance.gov.md). The tasks are the official Romanian text. The marking schemes of maths and history are our translation of the official Russian ones. Pictures are in `public/tasks/`. Topics are ours.

```bash
npm run seed
```

checks the records and fills the exam tables of `profu.db` (SQLite, not in git). Needs Node 24 or newer.

## Grading

The model gets the task, the official marking scheme and the answer, and gives points for every step. Code adds them up. In maths code also compares the final answer, so a wrong number cannot get all the points (`npm run eval:final`). For spelling in Romanian the model only writes the text without mistakes, and code compares the two and counts. `npm run eval:grade -- <model>` compares the points with ours on 42 answers: Apertus 70B gives the same total on 31 of them and is within one point on 37. The answers are ours, not real pupils', and the prompt was tuned on them.

## Textbooks

`npm run books` downloads the state textbooks in Romanian (maths 8 and 9, history 9, and Romanian 8 and 9 for Russian-language schools), loads their text into `profu.db` for search and makes pictures of the pages. Maths pages are cut at the subheadings, the others stay whole. The search goes by words and by meaning. Meaning comes from [nomic-embed-text-v2-moe](https://huggingface.co/nomic-ai/nomic-embed-text-v2-moe) (Apache 2.0), which runs inside the app; the script downloads it to `models/` (512 MB). The books and their text stay out of git. `npm run eval:books` checks the search on our questions.

The app does not explain anything itself: it finds the right page and shows it as it is printed, with a link.

## Tests on a topic

From the chat on a topic the pupil can take a test: one task on that topic from the exams of other years, graded like the mock exam. Each test moves our confidence in the topic one third of the way to its result, and the plan shows the new points at risk (`lib/progress.ts`, checked by `npm run eval:plan`). A task is given only once, because its result shows the marking scheme.
