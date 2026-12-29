# Tasks

## 1. Project setup

- [x] 1.1 Update Node.js to 22.23.4 or later, add `.nvmrc` and the `engines` field, and verify `node -v` meets the requirement
- [x] 1.2 Initialize Git with a `.gitignore` covering dependencies, build output, and copied Python runtime files, and verify `git status` lists only intended files
- [x] 1.3 Create the Astro project with React, MDX, Tailwind, and TypeScript 6 without overwriting existing OpenSpec and agent files, and verify the build and type check pass
- [x] 1.4 Set up Vitest and Playwright (Chromium and WebKit) with one smoke test each, and verify both commands pass
- [x] 1.5 Write a README with setup, development, test, and build commands, and verify each command runs as written

## 2. Content structure and pages

- [x] 2.1 Define content collections and schemas for modules, lessons, quizzes, and labs, and verify tests accept a valid fixture and reject invalid ones
- [x] 2.2 Implement teaching order and previous/next lookup, and verify unit tests cover the first, middle, and last items
- [x] 2.3 Add typed English and Spanish interface dictionaries and locale path helpers, and verify that removing a Spanish entry fails the type check
- [x] 2.4 Establish the visual design (type, color, spacing, page layout) for desktop and 320-pixel screens, and verify contrast meets WCAG AA
- [x] 2.5 Build the home, outline, lesson, and not-found pages in both languages, and verify browser tests cover navigation and reading with JavaScript disabled
- [x] 2.6 Add the language switch, page language declarations, and alternate-language links, and verify browser tests confirm the switch keeps the same page
- [x] 2.7 Add the English fallback with a notice for modules without Spanish, and verify it with a fixture module published only in English

## 3. Progress

- [x] 3.1 Implement the progress store with validation, versioning, memory fallback, and damaged-data backup, and verify unit tests cover each case and updates from two tabs
- [x] 3.2 Implement completion rules and the first-unfinished-item lookup, and verify unit tests cover every module completion scenario in the spec
- [x] 3.3 Add lesson completion controls, outline status, and the continue link, and verify a browser test sees progress after a reload and in the other language
- [x] 3.4 Add export, import, and erase with confirmation, and verify browser tests cover a round trip, an invalid file, and erasing
- [x] 3.5 Add notices for blocked storage and damaged data, and verify browser tests simulate both

## 4. Python runtime

- [x] 4.1 Add the script that copies the pinned Pyodide core files into a versioned public folder, and verify a clean build includes them
- [x] 4.2 Implement the Python code that runs student code (new namespace, captured output, output limit, `input()` handling, error line), and verify tests run it with Pyodide in Node.js
- [x] 4.3 Implement the checks API with `output`, `variables`, `tree`, and `rerun`, and verify tests cover changed values, a missing variable, and code that fails
- [x] 4.4 Implement the worker and its client with load, run, check, stop, and retry, and verify browser tests in Chromium and WebKit cover a normal run, an endless loop, endless printing, and a failed download
- [x] 4.5 Verify in a browser test that no Python files are requested before the first run or check

## 5. Exercises

- [x] 5.1 Build the exercise component with editor, run, stop, output, and loading status, and verify component tests cover each state and that only one exercise runs at a time
- [x] 5.2 Add error explanations in both languages for the error types in the spec, and verify a test triggers each one with real Python code
- [x] 5.3 Add check results, gradual hints, and the sample solution after the first check, and verify component tests cover passing, failing, and error results
- [x] 5.4 Save code and passes to the progress store and add reset with confirmation, and verify a browser test covers reload, language switch, and reset
- [x] 5.5 Add result announcements and keyboard behavior, and verify a browser test completes an exercise by keyboard and axe reports no violations
- [x] 5.6 Build the graded lab page, and verify passing it updates the outline
- [x] 5.7 Add the automated lab test that checks solutions, starters, alternatives, and wrong answers, and verify it fails for a deliberately broken fixture

## 6. Quizzes

- [x] 6.1 Implement scoring, the 70 percent passing rule, and best score, and verify unit tests cover the boundary and a lower later attempt
- [x] 6.2 Build the quiz page with feedback, results, review links, and retake, and verify a browser test covers passing, failing, no selection, and leaving midway

## 7. Module 1 in English

- [x] 7.1 Write the authoring guide covering lesson structure, beginner-friendly style, lab files, and updating both languages, and verify it by following it for lesson 1
- [x] 7.2 Write lesson 1, Your First Program, with its exercises, and verify the content and lab tests pass
- [x] 7.3 Write lesson 2, Variables and Types, with its exercises, and verify the content and lab tests pass
- [x] 7.4 Write lesson 3, Making Decisions, with its exercises, and verify hard-coded answers fail the lab tests
- [x] 7.5 Write lesson 4, Lists, with its exercises, and verify the content and lab tests pass
- [x] 7.6 Write lesson 5, Loops, with its exercises, and verify hard-coded answers fail the lab tests
- [x] 7.7 Write the graded lab, which analyzes a small list of values using only Module 1 concepts, and verify at least two different correct solutions pass
- [x] 7.8 Write the module quiz with at least 8 questions, and verify the content test confirms every lesson is covered
- [x] 7.9 Check that no lesson, lab, or quiz uses a concept before it is taught, and record the result in the authoring guide's concept list

## 8. Module 1 in Spanish

- [x] 8.1 Create a short glossary of technical terms for consistent translation, and verify the authoring guide links to it
- [x] 8.2 Translate the five lessons, and verify the content test passes with Spanish declared for the module
- [x] 8.3 Translate lab and quiz text, including hints, messages, and explanations, and verify the content test reports no missing text

## 9. Integration checks

- [x] 9.1 Add a browser test that completes all of Module 1 from the home page in each language, and verify the module is shown as completed
- [x] 9.2 Run axe and a 320-pixel overflow check on every page type in both languages, and verify there are no violations
- [x] 9.3 Measure the first Python run on a throttled connection, and record the time and transfer size in the README
- [x] 9.4 Run the full test suite against the production build served as plain static files with no special headers, and verify it passes

## Workflow follow-up

- Have a fluent Spanish speaker review Module 1 before it is announced.
- Try Module 1 on at least one real phone, and with someone who has never programmed.
- Choose the course name, and decide whether to use a custom domain. The current host is GitHub Pages.
