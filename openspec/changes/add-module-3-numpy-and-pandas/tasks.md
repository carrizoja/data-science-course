# Tasks

## 1. Packages in the browser

- [x] 1.1 Extend the script that prepares the Python files to download NumPy, pandas, and their dependencies, and verify tests cover a correct file, a wrong hash, a failed download, and a file that is already present
- [x] 1.2 Run the script before the unit tests and cache the files in continuous integration, and verify a clean checkout passes `npm test` and `npm run build`
- [x] 1.3 Add `packages` to `lab.json`, load them in the lab test, and add a fixture lab for each package, and verify an unknown package name fails the content test
- [x] 1.4 Load and import declared packages in the worker before the code starts, and verify browser tests in Chromium and WebKit cover a pandas run, a failed download with a retry, stopping while loading, and an exercise without packages that downloads none
- [x] 1.5 Show the loading message for data tools in both languages, and verify component tests cover an exercise that needs a package after Python is already loaded

## 2. Runner support for NumPy and pandas

- [x] 2.1 Accept NumPy booleans from checks, and verify runner tests cover one NumPy boolean and reject a whole column of booleans
- [x] 2.2 Reset the display settings of both packages before every execution, and verify a runner test changes them in one run and reads the defaults in the next
- [x] 2.3 Return notices for ignored changes and show them for runs and checks in both languages, and verify tests cover the notice, its line, a correct change with `.loc`, and other warnings staying hidden
- [x] 2.4 Add the explanations from design decision 7 in both languages, and verify a test triggers each one with the real packages and that a missing dictionary key keeps its own explanation
- [x] 2.5 Document packages, notices, and checks for tables in the authoring guide, and verify all existing labs still pass
- [x] 2.6 Measure the first pandas run and the first NumPy run with the method in the README, and verify the results are recorded there

## 3. Module 3 in English

- [x] 3.1 Create the module file and write lesson 1, NumPy Arrays, with at least two exercises, and verify the lab tests pass
- [x] 3.2 Write lesson 2, Your First DataFrame, with at least two exercises, and verify answers copied from the file fail the lab tests
- [ ] 3.3 Write lesson 3, Choosing Rows and Columns, with three exercises, and verify the lab tests pass
- [ ] 3.4 Write lesson 4, New Columns and Sorting, with at least two exercises, and verify an answer that changes only a filtered copy fails the lab tests
- [ ] 3.5 Write lesson 5, Missing Values, with at least two exercises, and verify an answer that treats missing values as 0 fails the lab tests
- [ ] 3.6 Write lesson 6, Grouping and Summarizing, with at least two exercises, and verify hard-coded answers fail the lab tests
- [ ] 3.7 Write the graded lab from design decision 9, and verify at least two different correct solutions pass and a hard-coded answer fails
- [ ] 3.8 Write the module quiz with at least 12 questions, two or more per lesson, and verify the content test passes with no problems
- [ ] 3.9 Check that nothing uses a concept before it is taught and that every output shown in a lesson matches the browser's Python, and record the Module 3 concepts and the result in the authoring guide

## 4. Module 3 in Spanish

- [ ] 4.1 Add the new terms to the Spanish glossary, and verify every concept in the Module 3 concept list has an entry or is a Python name
- [ ] 4.2 Translate the six lessons, including explanations of English column names, and verify each has the same exercises and code as the English lesson
- [ ] 4.3 Translate module, lab, and quiz text and declare Spanish for the module, and verify the content test reports no missing text

## 5. Integration checks

- [ ] 5.1 Add Module 3 to the real-content browser tests in each language, starting from the next link on the Module 2 quiz, and verify the outline shows all three modules as completed
- [ ] 5.2 Run axe and the 320-pixel overflow check on every Module 3 page in both languages, including the output of a wide table, and verify there are no violations
- [ ] 5.3 Run every check and all three browser suites, update the README and `HANDOFF.md`, and verify the results are recorded in the session notes

## Workflow follow-up

- Have a fluent Spanish speaker review Module 3 before it is announced.
- Try a pandas exercise on a real phone.
- Archive the change after all three parts are merged.
