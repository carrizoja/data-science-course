# Design

## Context

See proposal.md for motivation and `specs/` for required behavior. The repository has no application code and is not yet a Git repository.

Facts checked in December 2026 that shape the design:

- Astro 7.5.3 and its MDX and React integrations require Node.js 22.23.4 or later. The development machine has 22.22.1.
- `@astrojs/check` 0.9.12 supports TypeScript 5 and 6, while the latest TypeScript is 7.1.2.
- Pyodide 314.0.8 runs Python 3.14.2. It requires a module-type web worker.
- Pyodide's built-in interrupt needs `SharedArrayBuffer`, which depends on security headers that not every static host lets you set.
- Pyodide's browser default for `input()` uses `prompt()`, which workers do not provide.

## Goals / Non-Goals

**Goals:**

- Adding a module later means adding content files, not changing application code.
- The site runs on any static host with no special headers.
- Every lab is proven solvable by an automated test before it is published.
- Progress storage can later move to accounts without changing lessons, labs, or quizzes.

**Non-Goals:**

- Preventing cheating. Checks and solutions are delivered to the browser, and nothing of value depends on a pass.
- Offline use.
- Loading Python packages such as pandas. Module 1 uses only the standard library.
- A content editing interface. Authors edit files.

## Decisions

### 1. Static Astro pages with React islands

Astro renders lessons to HTML. React is used only for the exercise, quiz, and progress components.

```
 Astro page (static HTML)
 ├── lesson text, code examples, navigation
 ├── <Exercise>  React island ──▶ python-client ──▶ web worker (Pyodide)
 ├── <Quiz>      React island
 └── <Progress>  React island ──▶ progress store ──▶ localStorage
```

*Alternative:* a React single-page application. Rejected because lessons are mostly text and must be readable without JavaScript.

### 2. Content is data, organized by stable IDs

```
src/content/
├── modules/python-basics.json          order, lessons, graded lab, quiz, locales
├── lessons/{en,es}/python-basics/*.mdx
├── quizzes/python-basics.json          structure and text for both languages
└── labs/<lab-id>/
    ├── lab.json                        instructions, hints, messages (en, es)
    ├── starter.py
    ├── solution.py
    └── checks.py
```

Astro content collections validate the structured files with schemas. Lessons embed exercises by ID, so both languages use the same starter code and checks. IDs never change once published, because saved progress refers to them. Durations live in the module file, so both languages always show the same time.

Rules that span several files (complete translations, existing exercises, quiz coverage) are checked by `validateCourse`, which stops the build when it finds a problem. The content folder can be replaced with the `CONTENT_ROOT` variable. Browser tests use this to build a small fixture course that does not change when real lessons do.

Lab and quiz text for both languages lives in one file, which makes a missing translation easy to detect. Lesson prose is separate per language because long text is easier to edit that way.

### 3. English unprefixed, Spanish under `/es/`

This uses Astro's i18n routing with `prefixDefaultLocale: false`. Page addresses are the same in both languages apart from the prefix, which makes the language switch a simple path change.

Each module declares its `locales`. A content check fails if a declared locale is incomplete. If Spanish is not declared, the Spanish pages are generated from the English content with a notice. This supports writing in English first without publishing half-translated modules.

Interface text lives in typed dictionaries, so a missing Spanish entry is a type error.

*Alternative:* Astro's built-in fallback routing. Rejected because the page needs to display a notice and mark the content language.

### 4. Pyodide in one web worker per page, stopped by termination

A small client owns the worker and exposes `run`, `check`, and `stop`. The worker is created on the first run or check. Stop terminates it, and the next run creates a new one.

- *Benefit:* works on any host, and reliably stops any code.
- *Cost:* Python must start again after a stop. The files come from the browser cache, but startup still takes time, so the loading status is shown again.

*Alternative:* Pyodide's interrupt buffer. Rejected for now because of the header requirement. It could be added later behind the same client.

The worker enforces the output limit and sends output in batches, so endless printing cannot flood the page.

### 5. Self-host the Python runtime

A build script copies the core runtime files from the pinned `pyodide` npm package to a versioned public folder that Git ignores. This avoids depending on a third-party CDN and lets files be cached for a long time.

Later modules that need pandas or scikit-learn must decide between hosting those packages and using the CDN. That decision belongs to the change that introduces them.

### 6. How a run and a check work

Both execute student code in a new namespace with captured output. `input()` is replaced with a function that raises a dedicated error, which the interface explains.

`checks.py` contains one function per check. Each receives a result object with:

- `output`: the printed text
- `variables`: the student's variables after the run
- `tree`: the parsed code, only for exercises that require a specific technique
- `rerun(**values)`: runs the code again with different starting values for named top-level variables

`rerun` is how decision and loop exercises reject hard-coded answers. Module 1 students have not learned functions, so the checks cannot call their code directly. It sets each named variable right after its first top-level assignment, which also covers assignments such as `a, b = 1, 2`. If that assignment is missing, the check fails with a message asking the student to keep the variable.

Checks return a result and a message ID, never display text. The page looks up the message in its language.

Errors return the type, the message, and the line in the student's code. Explanations come from the interface dictionaries, keyed by error type.

### 7. Progress behind one interface

Components use a `ProgressStore` interface (read, update, subscribe, export, import, erase). The only implementation uses one versioned `localStorage` entry:

```
{ version, lessons: {id: completedAt}, labs: {id: {passedAt, attempted, code}},
  quizzes: {id: {bestScore, passedAt}} }
```

- Stored and imported data is validated against a schema.
- Every update reads the latest stored value first, and open tabs listen for changes, so two tabs do not overwrite each other's completed items.
- If storage is blocked, the store keeps progress in memory and reports that it is not persistent.
- Damaged data is moved to a backup entry before a new record is created.

Pages are static, so completion marks appear after the script loads. Space is reserved for them to avoid layout shifts.

*Alternative:* IndexedDB. Rejected because the data is small text and `localStorage` is simpler.

### 8. CodeMirror for the editor

CodeMirror 6 is modular, supports Python, and works on phones. Tab moves focus out of the editor by default, and indentation uses automatic indent plus a documented shortcut, so keyboard users are never trapped.

*Alternative:* Monaco. Rejected because it is larger and weaker on mobile.

### 9. Testing

| Level | Tool | Covers |
|---|---|---|
| Unit and component | Vitest | Progress store, scoring, completion rules, components |
| Labs | Vitest with Pyodide in Node.js | Every solution passes, every starter fails, listed wrong answers fail |
| Content | Vitest | Complete translations, valid IDs, quiz coverage, required lesson parts |
| Browser | Playwright with axe | Main journeys in both languages, stopping code, keyboard use, small screens |

Each lab lists at least one alternative correct solution and one wrong solution as test fixtures.

### 10. Versions

Node.js 22.23.4 or later, declared in `package.json` and `.nvmrc`. TypeScript stays on version 6 until `@astrojs/check` supports 7. Pyodide is pinned to an exact version, because a Python update can change error messages and lab behavior.

## Risks / Trade-offs

- **The first run is slow on weak connections** (about 13 MB before compression) → Load only on demand, show status, compress and cache files, and measure on a throttled connection before publishing.
- **Checks reject a correct answer, which discourages beginners** → Judge results rather than code, require alternative-solution fixtures, and offer the sample solution after one attempt.
- **Students lose progress by clearing browser data** → Offer export and import, and state clearly that progress lives on the device.
- **Spanish text drifts from English after edits** → The content check catches missing text but not outdated text. Changes to a translated lesson must update both files, as stated in the authoring guide.
- **Translated text sounds unnatural** → A fluent Spanish speaker reviews Module 1 before it is announced.
- **Safari or phones may lack memory for Python** → Test in WebKit automatically and on at least one real phone before announcing the course.

## Migration Plan

This is a new site with no users or data to migrate. The build produces a static folder that any host can serve. Rolling back means redeploying the previous build. Future changes to the progress format must read version 1.

## Open Questions

- **Course name:** a working title is kept in one configuration file until a name is chosen.
- **Hosting provider and domain:** any static host works. The site address is a configuration value, needed before publishing for language links.
