# Data Science from Scratch

A bilingual (English and Spanish) data science course for people who have never programmed. Students write and run Python in the browser, with nothing to install. The name is a working title.

**Status:** early development. Module 1 (Python Basics), Module 2 (Python for Data), and Module 3 (NumPy and pandas) are available in English and Spanish.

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

The first `npm run dev`, `npm run build`, or `npm test` downloads the Python packages that exercises use (NumPy, pandas, and the ones pandas needs, 8 MB in total) from the Pyodide file server and checks their hashes. Later runs use the files that are already there. Use `npm test` instead of `npx vitest`, which skips this step.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server at `http://localhost:4321` |
| `npm run check` | Checks types in Astro and TypeScript files |
| `npm test` | Runs unit tests |
| `npm run test:e2e` | Builds the fixture course and runs browser tests in Chromium and WebKit |
| `npm run test:e2e:real` | Builds the real course and runs the real-content browser tests in Chromium and WebKit |
| `npm run test:e2e:base` | Builds the real course under a folder, as on GitHub Pages, and checks links, files, and Python |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |

To see the small sample course used by browser tests, run `CONTENT_ROOT=tests/fixtures/content npm run dev`.

Before publishing, set `SITE_URL` to the public address when you build, for example `SITE_URL=https://example.com npm run build`. Links between languages need it. If the site is not at the top level of its address, also set `BASE_PATH` to its folder, for example `BASE_PATH=/data-science-course`.

`main` is published to GitHub Pages after every test passes. The workflow reads both values from the repository's Pages settings.

All browser test commands build production output and serve it as plain static files with no special headers.

GitHub runs the type check, the unit tests, the build, and all three browser suites on every pull request and on every push to `main` (`.github/workflows/tests.yml`). When a browser test fails, its trace is attached to the run for 7 days.

To run browser tests in one browser only, use `npm run test:e2e -- --project=chromium` (or `npm run test:e2e:real -- --project=chromium`).

## First Python run

Measured on 2026-12-29 with Playwright Chromium (cold cache) against the production build served as static files with gzip compression. Network conditions were 1.6 Mbit/s download, 750 kbit/s upload, and 150 ms latency (the Chrome DevTools Fast 3G preset), applied to all requests including the Python worker. The test opened the English lesson `/learn/python-basics/first-program/`, typed `print("Hello, world!")` in the first exercise, and pressed Run.

- **Time to first output:** 36.7 s from opening the lesson page. Of this, 2.3 s was needed for the page, React, and the code editor to become interactive, and 34.4 s from pressing Run until the output appeared.
- **Transfer size:** 6.7 MB compressed (14.3 MB before compression).
  - Page and editor assets: 290 KB compressed (796 KB before compression), including 124 KB for the code editor JavaScript chunk.
  - Python runtime files: 6.4 MB compressed (13.5 MB before compression).

Exercises that use data packages download more on their first run. Measured on 2026-12-30 with the sample course, Playwright Chromium with a cold cache, and a local server that limits all downloads together to 1.6 Mbit/s with 150 ms latency:

| First run on a page | Time to first output | Transfer size |
|---|---|---|
| `print()` only | 37.2 s | 6.7 MB |
| NumPy | 52.8 s | 9.7 MB |
| pandas | 79.9 s | 14.6 MB |

SQL exercises need no data package, because Python includes SQLite. Their pages load 6 KB more compressed JavaScript for SQL highlighting. In the sample course on 2026-12-31, a lesson with SQL exercises loaded 238 KB of compressed JavaScript, and a lesson with only Python exercises loaded 232 KB.

These are first-visit numbers. On later visits the browser cache serves the files without downloading them again.

## Project structure

| Path | Contents |
|---|---|
| `src/course/` | Course content rules, teaching order, and loading |
| `src/progress/` | Saved progress and completion rules |
| `src/python/` | Running and checking student code in a web worker |
| `src/i18n/` | Interface text in English and Spanish |
| `src/pages/`, `src/layouts/`, `src/components/` | Pages and their parts |
| `scripts/` | Prepares the Python runtime and packages in `public/pyodide/` before `dev`, `build`, and `test`, and serves static builds for tests |
| `tests/unit/` | Unit tests (Vitest) |
| `tests/e2e/` | Browser tests (Playwright) |
| `src/content/` | Course modules, lessons, labs, and quizzes. See `src/content/AUTHORING.md` before writing or translating content |
| `tests/fixtures/content/` | Small sample course used by browser tests |
| `openspec/` | Requirements, design, and task list |
| `HANDOFF.md` | Guide for coding agents working on the project |
