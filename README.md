# Data Science from Scratch

A bilingual (English and Spanish) data science course for people who have never programmed. Students write and run Python in the browser, with nothing to install. The name is a working title.

**Status:** early development. Module 1 (Python Basics) is available in English and Spanish.

## Setup

You need Node.js 22.23.4 or later. With [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install
npm install
npx playwright install chromium webkit
```

On Linux, the test browsers may also need system libraries. If Playwright reports missing dependencies, run:

```bash
sudo npx playwright install-deps chromium webkit
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server at `http://localhost:4321` |
| `npm run check` | Checks types in Astro and TypeScript files |
| `npm test` | Runs unit tests |
| `npm run test:e2e` | Builds the fixture course and runs browser tests in Chromium and WebKit |
| `npm run test:e2e:real` | Builds the real course and runs the real-content browser tests in Chromium and WebKit |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |

To see the small sample course used by browser tests, run `CONTENT_ROOT=tests/fixtures/content npm run dev`.

Before publishing, set `SITE_URL` to the public address when you build, for example `SITE_URL=https://example.com npm run build`. Links between languages need it.

To run browser tests in one browser only, use `npm run test:e2e -- --project=chromium`.

## Project structure

| Path | Contents |
|---|---|
| `src/course/` | Course content rules, teaching order, and loading |
| `src/progress/` | Saved progress and completion rules |
| `src/python/` | Running and checking student code in a web worker |
| `src/i18n/` | Interface text in English and Spanish |
| `src/pages/`, `src/layouts/`, `src/components/` | Pages and their parts |
| `scripts/` | Copies the Python runtime into `public/pyodide/` before `dev` and `build` |
| `tests/unit/` | Unit tests (Vitest) |
| `tests/e2e/` | Browser tests (Playwright) |
| `src/content/` | Course modules, lessons, labs, and quizzes. See `src/content/AUTHORING.md` before writing or translating content |
| `tests/fixtures/content/` | Small sample course used by browser tests |
| `openspec/` | Requirements, design, and task list |
| `HANDOFF.md` | Guide for coding agents working on the project |
