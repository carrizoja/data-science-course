# Handoff: Data Science Course

You are a coding agent taking over this project. The platform and Modules 1 to 3 are complete, and the rest of the course content comes next. This file tells you what to build, where the details are, and which rules to follow.

## Goal

Build a bilingual (English and Spanish) data science course website for people who have **never programmed**. The full course goes from Python basics to deep learning, with labs and a final project.

The first change, `add-course-platform-and-module-1`, is finished and archived: the site itself plus one complete module, Python Basics. The second change, `add-module-2-python-for-data`, is also finished and archived: Module 2, plus data files and clearer check errors in exercises. The third change, `add-module-3-numpy-and-pandas`, is finished and archived too: Module 3, plus NumPy and pandas in exercises. The active change is `add-module-4-sql-and-joins`, which the owner approved on 2026-12-31.

## Current state

- The site shell works in both languages: home, outline, lesson, and not-found pages, previous and next links, the language switch, and the English fallback.
- Module 1 (Python Basics) is written in English and Spanish in `src/content/`: five lessons with practice exercises, a graded lab, and a 13-question quiz. The content test (`tests/unit/course/content.test.ts`) checks the real course. Browser tests for the small fixture course (`npm run test:e2e`) build `tests/fixtures/content`; real-content browser tests (`npm run test:e2e:real`) build the whole course. They read the modules from the content files, so a new module is covered without changing them. Both suites serve built files as plain static files with no special headers using `scripts/serve-static.mjs`.
- Module 2 (Python for Data) is written in English and Spanish: six lessons with 18 practice exercises, a graded lab, and a 14-question quiz.
- Module 3 (NumPy and pandas) is written in English and Spanish: six lessons with 16 practice exercises, a graded lab, and a 13-question quiz.
- Progress works: lesson completion, outline status, the continue link, export, import, erase, and notices when saving fails. Components read it with `useProgress` and change it with `progressStore.update`, both in `src/progress/use-progress.ts`.
- Exercises and graded labs work: editor, run, stop, checks, hints, sample solution, reset, and optional data files. An exercise can also be written in SQL, or open a database from Python. The component is `src/components/exercise/Exercise.tsx`.
- Quizzes work: answer feedback, results with review links, retake, and the best score is kept. The component is `src/components/quiz/Quiz.tsx`.
- It is a Git repository. All finished work is merged into `main`. The remote `origin` is a public GitHub repository, and every push to `main` is published to `https://carrizoja.github.io/data-science-course/` after the tests pass.
- Python runs in a web worker: use the shared `python` client in `src/python/client.ts`. Browser tests also reach it through `/test/python/`, which exists only in the fixture build.
- All 47 tasks of the first change are done. The owner follow-ups are under "Waiting on the owner" below.
- The latest commits may exist only on the owner's computer. Compare with `origin` before you work from another copy, and ask the owner to push if commits are missing.
- The current requirements are in `openspec/specs/`. They pass `openspec validate --specs --strict`.

## What is left

Modules 1 to 3 are published in English and Spanish. Continue `add-module-4-sql-and-joins` from the first unchecked task in its `tasks.md`. It is delivered in three pull requests: platform (groups 1 and 2), English (group 3), and Spanish with integration checks (groups 4 and 5). The owner follow-ups are listed under "Waiting on the owner" below. The first-run measurement in `README.md` was made on a local server, so measure again on the published site.

Working rules and a list of existing code to reuse are in `.github/copilot-instructions.md`. They apply to every tool.

## Read these first

Run `openspec list` to find the active change, and read its files in the order below. For background, the finished changes are under `openspec/changes/archive/`: `2026-12-30-add-course-platform-and-module-1` for the platform, and `2026-12-31-add-module-3-numpy-and-pandas` as the model for a new module.

| Order | File | What it tells you |
|---|---|---|
| 1 | `proposal.md` | Why the change exists, what is in scope, and what is not |
| 2 | `design.md` | Architecture, decisions with reasons, and risks |
| 3 | `openspec/specs/*/spec.md` (from the repository root) | Current required behavior, with testable scenarios |
| 4 | `tasks.md` | The finished work, each task with its own verification |

If this file disagrees with those files, those files win.

## Decisions already made

Do not reopen these without asking the project owner:

- **Stack:** Astro (static output), React for interactive parts only, Tailwind CSS, MDX, TypeScript.
- **Labs:** Python runs in the browser with Pyodide, inside a web worker. Notebooks are for later modules.
- **Stopping code:** terminate the worker and create a new one on the next run. Do not use Pyodide's interrupt buffer, because it needs special server headers.
- **Python files:** copied from the pinned `pyodide` npm package and served by the site, not by a CDN. NumPy and pandas are downloaded while building, checked against the hashes in that package, and also served by the site. Each lab declares the packages it uses in `lab.json`.
- **Languages:** English at `/`, Spanish at `/es/`, with no automatic redirects.
- **Progress:** saved in the browser only. No accounts, backend, database, or analytics.
- **Course rules:** nothing is locked, the quiz passing score is 70 percent, and the sample solution appears after the first check.

## Known traps

- **Python packages:** Pyodide's `loadPackage` does not fail when a file is damaged. `load` in `src/python/runtime.ts` imports each package to find out. To add a package, change the list in `src/python/packages.ts` and the one in `scripts/copy-pyodide.mjs`.
- **Node.js:** Astro 7.5.3 needs 22.23.4 or later. The project uses 22.24.0 from `.nvmrc`. Run `nvm use` in the project folder before other commands.
- **TypeScript:** stay on version 6. `@astrojs/check` 0.9.12 does not support version 7.
- **Astro servers run in the background for agents.** Astro 7 detects coding agents and detaches `astro dev` and `astro preview`. Stop them with `npx astro dev stop` or `npx astro preview stop`, or add `--ignore-lock` to keep them in the foreground.
- **Leftover preview servers:** stopping `npx astro preview` can leave its Node.js process running. If port 4321 is busy, find the process that owns it, for example with `ss -ltnp`.
- **Slow first load in tests:** loading Python can take more than 5 seconds when browser tests run in parallel. `tests/e2e/exercises.spec.ts` waits up to 20 seconds.
- **`npm audit fix --force`:** do not run it. It downgrades Astro to version 5. The reported issues are in Astro's build-time SVG tooling.
- **Pyodide 314.0.8:** needs a module-type worker (`{ type: "module" }`).
- **Pyodide load failures:** Pyodide never reports a failed download of its WebAssembly file, so `src/python/worker.ts` watches for it. Check that this still works when you update Pyodide.
- **Static host settings:** the host must serve `.wasm` files as `application/wasm`, or Python does not load. Most do by default.
- **Lab checks:** a check is a function in `checks.py` that takes `result` and returns `True` or `False`. `prints_hello` uses the message `prints-hello` in `lab.json`. Names that start with `_` are helpers. Every lab also needs another correct solution in `accepted/` and a wrong answer in `rejected/`. `tests/unit/labs/` runs them all.
- **`input()`:** has no usable default inside a worker. The specs require a clear explanation instead.
- **Module 1 students have not learned functions.** Exercises must not require them. Checks change starting values with `rerun`, as described in `design.md`, decision 6.
- **Content IDs are permanent.** Saved progress refers to them, so do not rename them after publishing.
- **Existing files:** the project generator must not overwrite `openspec/`, `.agents/`, `.claude/`, `.github/`, or this file.
- **`.atl/`:** contains paths from the owner's computer. It is ignored by Git and must stay that way.

Library versions were checked in December 2026. Use current official documentation rather than memory for Astro 7, Tailwind 4, and Pyodide.

## How to work

1. Check the OpenSpec CLI with `openspec --version` (2.4.2 was used). If it is missing, install it with `npm install -g @fission-ai/openspec`.
2. Find the active change with `openspec list`. If there is none, ask the owner what to propose next. Otherwise, see the next work with:
   ```bash
   openspec instructions apply --change <change-name> --json
   ```
3. Work through the change's `tasks.md` in order. For behavior changes, write a failing test first.
4. Run the verification named in each task. Change `- [ ]` to `- [x]` only after it passes.
5. If the plan turns out to be wrong, stop and ask the owner, then update the planning file together with the code.

### Rules

- Write code, comments, and documentation in English. Only course and interface translations are in Spanish.
- Work on a feature branch. Use Conventional Commits (for example, `feat: add progress store`), and keep tests and documentation in the same commit as the behavior.
- Do not add AI attribution or `Co-Authored-By` lines to commits.
- Do not push, open pull requests, merge, deploy, or archive the change unless the owner asks.
- Do not start on items listed as out of scope in `proposal.md`.
- Report failed or skipped checks plainly. Do not mark a task as done if its verification did not run.

## Starting each tool

OpenCode and Copilot in the editor or terminal work on the local folder, so they see every commit. Copilot's cloud agent sees only what is on GitHub.

Open the tool at the repository root and send this prompt:

```text
Read HANDOFF.md, then the files it lists under "Read these first".
Implement the active OpenSpec change (see `openspec list`), starting
from the first unchecked task in tasks.md. Follow the rules in HANDOFF.md.
Before you stop, update tasks.md and the session notes in HANDOFF.md.
```

OpenSpec workflow skills are in `.agents/skills/`. If your tool does not load them automatically, read `.agents/skills/openspec-apply-change/SKILL.md`. GitHub Copilot also has `.github/agents/openspec.agent.md`. Copilot's cloud agent works from the GitHub repository, so it only sees commits that have been pushed.

## Waiting on the owner

None of these block implementation:

- Course name (use a working title from one configuration file)
- Custom domain (optional). The current host is GitHub Pages, at `https://carrizoja.github.io/data-science-course/`
- Spanish review by a fluent speaker
- Trials on a real phone and with someone who has never programmed

## Session notes

Add a short entry before you stop: date, tool, tasks finished, checks run with results, problems, and next step. Put the newest entry first.

- **2026-12-31, Claude Code:** The owner approved `add-module-4-sql-and-joins`. Groups 1 and 2 done: labs can use SQL or give Python a database file, both made from the lab's CSV files. The page shows the tables, the query result, and explanations of SQL errors in both languages. The sample course has one exercise of each kind in the `english-only` module. Type check, 430 unit tests, and all three browser suites (168, 112, and 6 tests) pass. The suites ran at the same time in separate copies of the project, in 100 seconds. Page sizes are in `README.md`. Next: publish the platform part, and then group 3, starting with task 3.1.

- **2026-12-31, Claude Code:** The Spanish part of Module 3 is merged (pull request #10). Copied the requirements of `add-module-3-numpy-and-pandas` to `openspec/specs/` (2 added, 7 changed) and archived the change. Updated this file and `.github/copilot-instructions.md` to match. No code changes. `openspec validate --all --strict` passes. Next: owner follow-ups, then a proposal for Module 4.

- **2026-12-30, Claude Code:** The English part of Module 3 is merged and live (pull request #9). Groups 4 and 5 done on `feat/module-3-spanish`, so all tasks of `add-module-3-numpy-and-pandas` are finished. A script copied the code blocks from the English lessons, so they are identical, and the texts explain the English column names. Every exercise was solved in a browser in both languages at a width of 320 pixels, and every page, quiz question, and a wide table passed axe and the overflow check. Unit tests (323) and browser suites (158, 112, and 6) pass. One pandas browser test needed a longer wait for the first load on a busy computer. Next: merge the Spanish part, and archive the change. Still open for the owner: a review by a fluent Spanish speaker, a trial with a beginner, and a pandas exercise on a real phone.

- **2026-12-30, Claude Code:** The English part of Module 3 is complete on `feat/module-3-english` (tasks 3.7 to 3.9): the graded lab `numpy-and-pandas-lab`, a quiz with 13 questions, and the concept list in the authoring guide. The build and the content test work again. The browser tests for the real course now read the modules from `src/content/modules`, so a new module needs no change there. Also fixed the quiz, which was wider than a small phone screen when a question had a long line of code. Next: publish the English module, and then the Spanish translation (group 4).

- **2026-12-30, Claude Code:** The owner accepted lessons 1 and 2. Tasks 3.3 to 3.6 done on `feat/module-3-english`: lessons 3 to 6 with eleven exercises. All 37 lesson examples were run with the course's Python and match the output shown. Next: the graded lab (3.7), the quiz (3.8), and the concept list (3.9). Until then, `npm run build` and the content test still fail, because the graded lab and the quiz do not exist yet.

- **2026-12-30, Claude Code:** The platform part of Module 3 is merged (pull request #8). Tasks 3.1 and 3.2 done on `feat/module-3-english`: lessons 1 and 2 with five exercises. The owner reviews them before the other four are written. Every example was run with the course's Python, and its output matches the lesson. Until the module is complete, `npm run build` and the content test fail, because the module file lists lessons that do not exist yet. Also fixed two small review findings: the explanation for `**` on text columns, and a longer limit for package downloads. Next: task 3.3 after the review.

- **2026-12-30, Claude Code:** The owner approved `add-module-3-numpy-and-pandas`. Groups 1 and 2 done: exercises can declare NumPy and pandas, which the site serves itself and the worker loads before the code starts. The runner accepts NumPy booleans from checks, resets display settings, and reports changes that pandas ignores. Common table mistakes have explanations in both languages. The sample course has a NumPy and a pandas exercise in the `english-only` module. First-run times are in `README.md`. Type check, 301 unit tests, build, and all three browser suites (158, 80, and 6 tests) pass, and a copy without downloaded packages passes `npm test` and `npm run build`. A native review approved the change with four small findings, all fixed: package downloads are tried three times, the cache key includes the script, only pandas' own warning gives a notice, and plain Python errors with `&` keep their own explanation. Also fixed an old race in the progress import tests, which chose a file before the page was ready. Unit tests are now 305. Next: group 3, starting with task 3.1.

- **2026-12-30, Claude Code:** Copied the requirements of `add-module-2-python-for-data` to `openspec/specs/` (2 added, 7 changed) and archived the change. Updated this file and `.github/copilot-instructions.md` to match. No code changes. `openspec validate --all --strict` passes. Next: owner follow-ups, then a proposal for Module 3.

- **2026-12-30, Claude Code:** Groups 4 and 5 done, so all tasks of `add-module-2-python-for-data` are finished. Module 2 is in Spanish; a script copied the code blocks from the English lessons, so they are identical. Lessons and labs explain English column names in Spanish. The real-content browser tests now complete both modules in each language, check every Module 2 page, and load progress saved before Module 2 that includes removed items. Type check, 244 unit tests, build, and all three browser suites (148, 80, and 6 tests) pass. Next: the owner opens and merges the pull request, then archive the change. A fluent speaker still has to review the Spanish.

- **2026-12-30, Claude Code:** Tasks 3.7 to 3.9 done, so the English module is complete and `npm run build` works again. A review of lessons 3 to 6 found two exercises that accepted a fixed printed answer, `product-dictionary-practice` and `price-label-practice`; both are fixed. The graded lab also asks for the number of skipped rows, because treating an empty value as 0 gives the same income. Type check, 243 unit tests, and all three browser suites (148, 46, and 6 tests) pass. Next: the owner opens the pull request for group 3, then task 4.1.

- **2026-12-30, Claude Code:** Tasks 3.3 to 3.6 done: lessons 3 to 6 of Module 2, with twelve exercises. The last three use data files. Type check, all three browser suites (148, 46, and 6 tests, on copies with a placeholder graded lab and quiz), and 240 of 242 unit tests pass. The other two are the content tests, which still wait for tasks 3.7 and 3.8. Do not merge `feat/module-2-english` before then. Every lesson example matches real Python output. Next: task 3.7, the graded lab.

- **2026-12-30, Claude Code:** Tasks 3.1 and 3.2 done: lessons 1 and 2 of Module 2, with six exercises. The owner reviews them before the other four are written. Also fixed duplicate names of output and error areas when several exercises on a page have run, and added an explanation for a wrong number of arguments. Type check, all three browser suites, and 228 of 230 unit tests pass. The other two are the content tests, which fail until the module has its graded lab and quiz (tasks 3.7 and 3.8), and so does `npm run build`. Do not merge `feat/module-2-english` before then. To preview, copy the project and add a placeholder graded lab and quiz to the copy. Next: task 3.3.

- **2026-12-30, Claude Code:** Groups 1 and 2 of `add-module-2-python-for-data` done: student errors are shown inside the failed check, four more errors are explained, and labs can include data files. The fixture lab `numbers-practice` now uses a CSV file. Type check, 221 unit tests, and all three browser suites (148, 46, and 6 tests) pass. A check that compares only the output passes when a rerun prints the right answer and then fails, so compare `error` too when that matters. To run the browser suites at the same time, give each its own copy of the project, because Astro's content cache is shared. Next: task 3.1.

- **2026-12-30, Claude Code:** Planned Module 2 as `add-module-2-python-for-data`; the owner approved it. No code changes. `openspec validate --all --strict` passes. Next: task 1.1.

- **2026-12-30, Claude Code:** Copied the requirements of `add-course-platform-and-module-1` to `openspec/specs/` and archived the change. Updated this file and `.github/copilot-instructions.md` to match. No code changes. `openspec validate --specs --strict` passes. Next: owner follow-ups, then a proposal for Module 2.

### Note for Claude Code (2026-12-29, OpenCode)

OpenCode completed groups 6 to 9 of `add-course-platform-and-module-1`. All 47 tasks in `tasks.md` are checked; OpenSpec state is `all_done`. Do not archive the change unless the owner asks, and nothing has been pushed.

What changed:

- **Quizzes (group 6):** scoring, 70% passing rule, and best-score retention in `src/progress/quizzes.ts`; quiz page with feedback, results, review links, and retake in `src/components/quiz/Quiz.tsx`; browser tests in `tests/e2e/quizzes.spec.ts`. `notReady` was removed from both dictionaries.
- **Module 1 English (group 7):** authoring guide `src/content/AUTHORING.md`; Module 1 `python-basics` in `src/content/` with 5 lessons, 10 practice labs, graded lab `python-basics-lab` (two correct solutions), 13-question quiz, and the real-content test `tests/unit/course/content.test.ts`. The concept check is recorded in the guide.
- **Module 1 Spanish (group 8):** glossary `src/content/GLOSSARY.md` linked from the guide; Spanish lessons, lab text, and quiz, with the module declaring `locales: ["en", "es"]`.
- **Integration (group 9):** plain static server `scripts/serve-static.mjs`; both browser suites build production output and serve it as plain static files without special headers. `npm run test:e2e` runs the fixture suite (136 tests). `npm run test:e2e:real` runs the real-content suite (`playwright.real.config.ts`, `tests/e2e-real/`, 46 tests): completing Module 1 in both languages, axe and 320px checks on every real page, and a no-special-headers check. `dist-real/` is ignored and excluded in `tsconfig.json`. The throttled first-Python-run measurement is in `README.md`.

Problems found and fixed along the way: CodeMirror's editor textbox needed `tabindex="0"` to pass axe's `scrollable-region-focusable` rule; `npm run check` ran out of memory until `dist-real` was added to `tsconfig.json` excludes; the first measurement missed worker traffic so it was redone with server-side throttling.

Verification on the final state (2026-12-29): `npm run check` 0 errors/warnings, `npm test` 183 tests, `npm run test:e2e` 136 tests, `npm run test:e2e:real` 46 tests, `npm run build` 19 pages, `openspec validate add-course-platform-and-module-1 --strict` valid.

Still open for the owner: fluent Spanish review, a real-phone and beginner trial, and choosing the course name, hosting provider, and domain; archiving the OpenSpec change also awaits the owner.

- **2026-12-29, Claude Code:** Pull request #1 is merged. GitHub runs every test on pull requests and on `main`. Added `BASE_PATH` so the site can live under a folder, browser tests for it (`npm run test:e2e:base`), and a deployment to GitHub Pages after the tests pass on `main`. The owner decided to make the repository public. Two editors on a page load in any order, so tests must wait with `waitUntilInteractive` before they use the first one.
- **2026-12-29, Claude Code:** The rest of the branch passed native review up to `5f2e6cf`. Fixed its findings, except that the README measurement still has no saved script: measure again on the real host. Remaining: owner follow-ups in `tasks.md`.
- **2026-12-29, Claude Code:** Reviewed groups 6 to 9 and fixed five findings: quiz answers were always the first option, the question 2 explanation was wrong, question 5 was ambiguous, two labs accepted hard-coded output, and the quiz lost keyboard focus between questions and at the results. Added tests for answer positions, hard-coded output, and focus. Remaining: owner follow-ups in `tasks.md`.
- **2026-12-29, OpenCode:** Group 9 done. All 47 tasks complete. Added real-content browser suites (`tests/e2e-real/`, `playwright.real.config.ts`, `npm run test:e2e:real`) covering completing Module 1 in both languages, axe and 320-pixel checks on every real page, and Python on plain static files without special headers. Added `scripts/serve-static.mjs`; both browser suites now serve production builds as plain static files. Fixed a CodeMirror accessibility issue found by axe (editor textbox `tabindex="0"`). Recorded the throttled first-run measurement in the README. Checks: type check, 183 unit tests, 136 fixture browser tests, 46 real-content browser tests, real build (19 pages), `openspec validate --strict` pass. Remaining: owner follow-ups in `tasks.md`.
- **2026-12-29, OpenCode:** Group 8 done: Spanish glossary (`src/content/GLOSSARY.md`) linked from the authoring guide, and Module 1 translated into Spanish (five lessons, all lab text, quiz). The content test passes with Spanish declared and reports no missing text. Type check, 183 unit tests, 136 browser tests, the real-content build (19 pages, Spanish pages use the Spanish content), and `openspec validate --strict` pass. Next: task 9.1.
- **2026-12-29, OpenCode:** Group 7 done: authoring guide (`src/content/AUTHORING.md`), Module 1 in English (five lessons, ten practice labs, graded lab, 13-question quiz), content test (`tests/unit/course/content.test.ts`), and concept check recorded in the guide. Type check, 183 unit tests, 136 browser tests, the real-content build (19 pages), and `openspec validate --strict` pass. Next: task 8.1.
- **2026-12-29, OpenCode:** Group 6 done: quiz scoring, best score, and the quiz page. Type check, 170 unit tests, and 136 browser tests pass. Next: task 7.1.
- **2026-12-29, Claude Code:** Updated this file so OpenCode or Copilot can continue. No code changes. Next: task 6.1.
- **2026-12-29, Claude Code:** Fixed the findings from the review of groups 3 and 4. Group 5 done. Type check, 162 unit tests, and 128 browser tests pass. The code editor adds about 124 KB of compressed JavaScript to lesson pages, so include it when measuring in task 9.3. Next: task 6.1.
- **2026-12-29, Claude Code:** Group 4 done. Loading, stopping, and restarting Python work in Chromium and WebKit without special headers. Type check, 115 unit tests, and 112 browser tests pass. Found and handled a Pyodide problem: a failed WebAssembly download was never reported. Next: task 5.1.
- **2026-12-29, Claude Code:** Took over from Copilot. Group 3 done. Type check, 80 unit tests, and 92 browser tests (Chromium and WebKit) pass. Lab and quiz results already count toward completion, but nothing saves them until groups 5 and 6. The outline page loads about 97 KB of compressed JavaScript, mostly React. Next: task 4.1.
- **2026-12-22, Claude Code:** Handed groups 3 to 9 to GitHub Copilot. No code changes. Next: task 3.1.
- **2026-12-22, Claude Code:** Group 2 done. 43 unit tests and 60 browser tests (Chromium and WebKit, with axe and 320-pixel checks) pass. To see pages with content, run `CONTENT_ROOT=tests/fixtures/content npm run dev`. Next: group 3 or 4.
- **2026-12-22, Claude Code:** Tasks 1.4 and 1.5 done. The system libraries are installed, and the browser test passes in Chromium and WebKit. Next: task 2.1.
- **2026-12-22, Claude Code:** Task 1.3 done. Build, type check, unit test, and the Chromium browser test pass. The WebKit test fails to launch until `sudo npx playwright install-deps webkit` is run, so 1.4 and 1.5 stay open. Next: finish 1.4 and 1.5, then 2.1.
- **2026-12-22, Claude Code:** Task 1.1 done: Node.js 22.24.0 installed, `.nvmrc` and `engines` added. `node -v` checked from a fresh shell. Next: task 1.3.
- **2026-12-22, Claude Code:** Planning completed and validated. Task 1.2 done: Git initialized and planning files committed. No application code. Next: task 1.1.
