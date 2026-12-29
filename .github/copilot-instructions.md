# Instructions for GitHub Copilot

> **On hold since 2026-12-29:** Claude Code took over the implementation. Do not start work unless the owner asks. See `HANDOFF.md` for the current state.

You are implementing the OpenSpec change `add-course-platform-and-module-1`: a bilingual data science course site for people who have never programmed. You are the only agent working on it.

Groups 1 and 2 are done. Your work is **groups 3 to 9 in `tasks.md`**, 35 tasks, in order.

## Before you write code

1. Start from the branch `feat/course-platform-module-1`. `main` has only early planning files.
2. Read `HANDOFF.md`, then the files it lists under "Read these first". Ignore its section about several agents.
3. Set up and confirm that everything passes before you change anything:

   ```bash
   nvm install            # Node.js version from .nvmrc
   npm ci
   npx playwright install chromium webkit
   npm run check && npm test && npm run test:e2e
   ```

   If WebKit reports missing libraries on Linux, run `sudo npx playwright install-deps webkit`, or ask the owner to run it.

## How to work

- Do one task group per session. Large sessions lose track of requirements.
- For each task: read the matching requirements in `specs/`, write a failing test, implement, then run the verification named in the task.
- Change `- [ ]` to `- [x]` only after that verification passes. If a check fails or cannot run, leave the task open and say so.
- At the end of each group, run every check:

  ```bash
  npm run check
  npm test
  npm run test:e2e
  openspec validate add-course-platform-and-module-1 --strict
  ```

- Commit each finished piece of behavior with its tests and documentation, using Conventional Commits. Do not add `Co-Authored-By` or other AI attribution.
- Before you stop, add an entry to the session notes in `HANDOFF.md`.

## Limits

- Do not merge, deploy, archive the change, or commit to `main`.
- Do not push unless the owner asks. If you run as the cloud agent, use your own branch and a draft pull request that targets `feat/course-platform-module-1`.
- Do not build anything listed as out of scope in `proposal.md`.
- Do not weaken a test, a schema, or `validateCourse` to make a check pass.
- Do not run `npm audit fix --force`. It downgrades Astro.
- If the plan is wrong or a requirement is unclear, stop and ask the owner. Do not choose a different design on your own.

## Code that already exists

| Need | Use |
|---|---|
| Teaching order, previous and next | `courseItems`, `moduleItems`, `neighbors` in `src/course/order.ts` |
| Course data and lesson text | `src/course/load.ts` (build time only) |
| Content rules | `src/course/schema.ts` and `src/course/validate.ts` |
| Interface text | `src/i18n/en.ts` and `es.ts`. Add every entry to both |
| Links in the right language | `localePath` in `src/i18n/locale.ts` |
| Course text with English fallback | `pick(text, contentLocale)`, not the page language |
| Colors, type, buttons, code areas | `src/styles/global.css`. Do not add new colors without a reason |

## Notes for each group

**Group 3, progress**
- Lesson IDs are unique only inside a module. Save lessons as `<module>/<lesson>`, labs by lab ID, and quizzes by module ID.
- The bars in the outline show duration. Do not turn them into progress bars. Show completion with a mark and text, not with color alone.
- Pages are static, so reserve space for completion marks to avoid layout shifts.

**Group 4, Python runtime**
- This is the riskiest group. If something in `design.md` does not work in WebKit, stop and report it before building on top of it.
- The step that copies Pyodide must run before `dev`, `build`, and the browser tests. `public/pyodide/` is ignored by Git.
- Labs in `tests/fixtures/content/labs/` have no `checks.py` yet. Add them here.
- Stop code by terminating the worker. Do not add COOP or COEP headers.

**Group 5, exercises**
- `src/components/Exercise.astro` currently shows only the starter code. Keep its server-rendered text and its `<noscript>` message when you add the React component.
- Pass text from Astro to React as props. Do not import `src/course/load.ts` in browser code.
- Remove the "not ready yet" message from the graded lab page when it works.

**Group 6, quizzes**
- Remove the "not ready yet" message from the quiz page, and delete `notReady` from both dictionaries.

**Group 7, Module 1 in English**
- Real content goes in `src/content/`, with the same structure as `tests/fixtures/content/`. Use the module ID `python-basics`.
- Start with `"locales": ["en"]`. Add `"es"` in group 8, when the translation is complete.
- Readers have never programmed. Use short sentences, explain each new term when it first appears, and never use an idea before it is taught. Functions are not part of this module.

**Group 8, Module 1 in Spanish**
- Use neutral Spanish that reads naturally in any country, and address the reader as "tú", as `es.ts` does. Do not translate code.

**Group 9, integration**
- The existing browser tests use the fixture course. The tests for tasks 9.1 and 9.4 need a build of the real content, so give them their own output folder and port.

## When you finish

Report what works, the result of each check, and anything that is still open. Leave the items under "Workflow follow-up" in `tasks.md` to the owner.
