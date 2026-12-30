# Tasks

## 1. Errors during checks

- [x] 1.1 Report errors from the student's code during a check as `student-error`, including `input()` and failed reruns, and verify runner tests cover a function that raises, a function that calls `input()`, a rerun that fails, and a wrong number of parameters
- [x] 1.2 Discard text printed while a check calls a function, and verify a runner test shows it does not reach the student's output
- [x] 1.3 Show student errors inside the failed check with the line and explanation, and verify component tests cover it in both languages
- [x] 1.4 Add explanations in both languages for missing key, missing file, unknown attribute, and unknown module errors, and verify a test triggers each one with real Python code

## 2. Data files in exercises

- [x] 2.1 Rebuild the working folder with the given files before every execution, and verify runner tests cover reading, overwriting, an extra file left by an earlier run, and a lab without files
- [x] 2.2 Add `rerun_with_files` for checks, and verify tests cover changed contents and an unknown file name
- [x] 2.3 Read `files/` from lab folders and enforce the limits on number, size, encoding, and names, and verify the content tests report each violation
- [x] 2.4 Pass files through the client and worker, and verify a browser test reads a file in Chromium and WebKit and that another exercise on the page cannot open it
- [x] 2.5 Show files in the exercise, and verify browser tests cover keyboard scrolling, axe, and a 320-pixel screen with a long line
- [x] 2.6 Load files in the lab test, add a fixture lab that uses one, and document data files, `rerun_with_files`, and function checks in the authoring guide, and verify all Module 1 labs still pass

## 3. Module 2 in English

Until task 3.8 is done, the content test reports the missing graded lab and quiz. Do not merge this group before then.

- [ ] 3.1 Create the module file and write lesson 1, Functions, with three exercises, and verify the lab tests pass
- [ ] 3.2 Write lesson 2, Functions That Return Values, with three exercises, and verify an answer that prints instead of returning fails the lab tests
- [ ] 3.3 Write lesson 3, Dictionaries, with at least two exercises, and verify the lab tests pass
- [ ] 3.4 Write lesson 4, Working with Text, with at least two exercises, and verify the lab tests pass
- [ ] 3.5 Write lesson 5, Tables as Lists of Dictionaries, with at least two exercises, and verify hard-coded answers fail the lab tests
- [ ] 3.6 Write lesson 6, Reading CSV Files, with at least two exercises that use data files, and verify answers copied from the file fail the lab tests
- [ ] 3.7 Write the graded lab from design decision 7, and verify at least two different correct solutions pass and a hard-coded answer fails
- [ ] 3.8 Write the module quiz with at least 12 questions, two or more per lesson, and verify the content test passes with no problems
- [ ] 3.9 Check that nothing uses a concept before it is taught, and record the Module 2 concepts and the result in the authoring guide

## 4. Module 2 in Spanish

- [ ] 4.1 Add the new terms to the Spanish glossary, and verify every concept in the Module 2 concept list has an entry or is a Python name
- [ ] 4.2 Translate the six lessons, including explanations of English column names, and verify each has the same exercises and code as the English lesson
- [ ] 4.3 Translate module, lab, and quiz text and declare Spanish for the module, and verify the content test reports no missing text

## 5. Integration checks

- [ ] 5.1 Extend the real-content browser tests to complete Module 2 in each language, starting from the next link on the Module 1 quiz, and verify the outline shows both modules as completed
- [ ] 5.2 Run axe and the 320-pixel overflow check on every Module 2 page in both languages, and verify there are no violations
- [ ] 5.3 Verify with a test that progress saved before Module 2 still loads, and that progress for items that no longer exist causes no errors
- [ ] 5.4 Run every check and all three browser suites, update the README and `HANDOFF.md`, and verify the results are recorded in the session notes

## Workflow follow-up

- Have a fluent Spanish speaker review Module 2 before it is announced.
- Try lessons 1 and 2 with someone who has finished Module 1 and has not programmed before.
- Archive the change after all three parts are merged.
