# Data Science from Scratch

A bilingual (English and Spanish) data science course for people who have never programmed. Students write and run Python in the browser, with nothing to install. The name is a working title.

**Status:** early development. The site setup is in place, and Module 1 (Python Basics) is being built.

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
| `npm run test:e2e` | Builds the site and runs browser tests in Chromium and WebKit |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |

To run browser tests in one browser only, use `npm run test:e2e -- --project=chromium`.

## Project structure

| Path | Contents |
|---|---|
| `src/` | Site source code |
| `tests/unit/` | Unit tests (Vitest) |
| `tests/e2e/` | Browser tests (Playwright) |
| `openspec/` | Requirements, design, and task list |
| `HANDOFF.md` | Guide for coding agents working on the project |
