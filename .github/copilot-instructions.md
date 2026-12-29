# Instructions for GitHub Copilot

You are implementing the OpenSpec change `add-course-platform-and-module-1`: a bilingual data science course site for people who have never programmed. You are the only agent working on it. Other tools, such as OpenCode, can follow these instructions too.

Groups 1 to 9 are done. All tasks in `tasks.md` are complete; the remaining items are the owner follow-ups under "Workflow follow-up".

## Before you write code

1. Start from the branch `feat/course-platform-module-1`. `main` has only early planning files. The branch must contain the commit `feat: let students run, check, and reset exercises and graded labs`. If it does not, stop and ask the owner to push.
2. Read `HANDOFF.md`, then the files it lists under "Read these first".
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
| Read progress in a component | `useProgress` in `src/progress/use-progress.ts` |
| Change progress | `progressStore.update`, with a pure function like those in `src/progress/labs.ts` |
| What counts as completed | `src/progress/completion.ts` |
| Confirmation dialog | `src/components/progress/ConfirmDialog.tsx` |
| Run or check Python | The shared `python` client in `src/python/client.ts` |
| Exercise in a lesson | `<Exercise id="lab-id" />` in the MDX file |
| Colors, type, buttons, code areas | `src/styles/global.css`. Do not add new colors without a reason |

## Notes for each group

**Group 6, quizzes**
- Save results under the module ID: `quizzes[moduleId] = { bestScore, passedAt }`. `bestScore` is a percentage from 0 to 100 that is not rounded, so compare it with 70 directly.
- Put the update in a pure function next to `src/progress/labs.ts`. A lower later score must not change `bestScore` or `passedAt`. Completion and the outline already read these values.
- Pass the quiz text from Astro as props in one language, as `exerciseData` in `src/course/load.ts` does for exercises. Do not import `load.ts` in browser code.
- A button that becomes `disabled` loses the keyboard focus. Use `aria-disabled`, like `Control` in `src/components/exercise/Exercise.tsx`. Announce results with `role="status"`.
- Remove the "not ready yet" message from the quiz page, and delete `notReady` from both dictionaries. Keep the `<noscript>` message.

**Group 7, Module 1 in English**
- Real content goes in `src/content/`, with the same structure as `tests/fixtures/content/`. Use the module ID `python-basics`. The folder does not exist yet.
- Each lab folder needs `lab.json`, `starter.py`, `solution.py`, `checks.py`, another correct solution in `accepted/`, and a wrong answer in `rejected/`. `npm test` runs them all with real Python.
- A check is a function that takes `result` and returns `True` or `False`. `prints_total` uses the message `prints-total`. `result` has `output`, `variables`, `tree`, `error`, and `rerun(name=value)`. See decision 6 in `design.md`.
- For decisions and loops, use `rerun` with other values, and put a hard-coded answer in `rejected/`.
- `input()` does not work in exercises. Use variables with starting values.
- Start with `"locales": ["en"]`. Add `"es"` in group 8, when the translation is complete.
- Readers have never programmed. Use short sentences, explain each new term when it first appears, and never use an idea before it is taught. Functions are not part of this module.

**Group 8, Module 1 in Spanish**
- Use neutral Spanish that reads naturally in any country, and address the reader as "tú", as `es.ts` does. Do not translate code.

**Group 9, integration**
- The existing browser tests use the fixture course. The tests for tasks 9.1 and 9.4 need a build of the real content, so give them their own output folder and port.
- Lesson pages load about 124 KB of compressed JavaScript for the code editor, besides React. Include it in the measurements for task 9.3.

## When you finish

Report what works, the result of each check, and anything that is still open. Leave the items under "Workflow follow-up" in `tasks.md` to the owner.
