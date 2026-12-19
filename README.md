# Profu

Приложение для девятиклассников Молдовы: по пробному экзамену находит темы, где ученик может потерять баллы, и разбирает с ним ошибки.

Проект для хакатона, задача «Sovereign AI on a budget». План: полностью открытая модель, которая работает на своём железе и без интернета.

## Что уже есть

Кликабельный макет на Next.js. На вопросы в чате отвечает модель. Прогноз и план занятия написаны заранее, пробник ответы не проверяет, аккаунты ничего не сохраняют.

| Адрес | Экран |
|---|---|
| `/` | Главная |
| `/exam` | Пробник по математике |
| `/result/[id]` | Разбор пробника |
| `/result/[id]/plan` | Прогноз и план |
| `/chat` | Разбор ошибок |
| `/login` | Аккаунт |
| `/progress` | Мой прогресс |

## Запуск

Нужен Node.js 20.9 или новее.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Откройте http://localhost:3000.

## Модель

По умолчанию это [Apertus 8B](https://huggingface.co/swiss-ai/Apertus-8B-Instruct-2509), полностью открытая модель, через [Public AI](https://platform.publicai.co). Ключ создаётся там же и вписывается в `.env.local` как `MODEL_API_KEY`.

Подойдёт любой сервер с API в стиле OpenAI, в том числе свой на `llama.cpp`: поменяйте `MODEL_BASE_URL` и `MODEL_NAME`.

## Источники

- Названия тем: [программа экзамена по математике, ANCE](https://ance.gov.md/sites/default/files/09_programa_de_examen_matematica_ru.pdf) (файл 2022 года). Порядок тем и зависимости составлены нами, учитель их ещё не проверял.
- Задания: упрощённый перевод экзамена 2026 года.
- Учебники: [eduresurse.gov.md](https://www.eduresurse.gov.md).

## Exams

`data/` holds nine state exams (maths, Romanian for Russian-language schools, history; main session, 2024 to 2026) with the official marking schemes from [ance.gov.md](https://ance.gov.md). Pictures are in `public/tasks/`. Topics are ours.

```bash
npm run seed
```

checks the records and fills the exam tables of `profu.db` (SQLite, not in git). Needs Node 24 or newer.

## Textbooks

`npm run books` downloads the state math textbooks for grades 8 and 9, cuts them into chunks and loads the text into `profu.db` for search. It also cuts a picture of every chunk out of the page, because formulas fall apart as plain text. The search goes by words and by meaning. Meaning comes from [nomic-embed-text-v2-moe](https://huggingface.co/nomic-ai/nomic-embed-text-v2-moe) (Apache 2.0), which runs inside the app; the script downloads it to `models/` (512 MB). It needs `pdftotext` (`brew install poppler`). The books and their text stay out of git.

In the math chat the app does not explain anything itself: it finds the right piece of the textbook and shows it as it is printed, with a link to the page. `npm run eval:books` checks the search on our questions.

## Tests on a topic

From the chat on a topic the pupil can take a test: one task on that topic from the exams of other years, graded like the mock exam. Each test moves our confidence in the topic one third of the way to its result, and the plan shows the new points at risk (`lib/progress.ts`, checked by `npm run eval:plan`). A task is given only once, because its result shows the marking scheme.
