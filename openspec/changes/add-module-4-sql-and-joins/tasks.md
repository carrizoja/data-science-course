# Tasks

## 1. SQL in the runner and the lab format

- [x] 1.1 Add `language` and `database` to the lab format, turn CSV files into tables with column types, and verify tests cover whole numbers, decimals, text, missing values, a name that is a keyword, a row with a wrong number of values, and a lab without a language
- [x] 1.2 Run one read-only query against a new database in the runner, and verify runner tests cover rows, no rows, an empty query, a final semicolon, two queries, the row limit, and rejected attempts to change data or settings
- [x] 1.3 Give checks of SQL labs the query result and `same_rows`, and verify tests cover row order, decimals, `NULL`, other rows with the original column types, and a check that uses `variables`
- [x] 1.4 Create the database file for Python labs that declare one, and verify tests read it with pandas and find the original rows after an earlier run deleted them
- [x] 1.5 Let the lab test verify SQL labs, add fixture labs for an SQL exercise and a Python exercise with a database, document both in the authoring guide, and verify all existing labs still pass

## 2. SQL exercises on the page

- [ ] 2.1 Show the exercise tables with names, types, rows, and `NULL`, and verify tests cover keyboard scrolling, a page without JavaScript, and no violations in axe and at 320 pixels
- [ ] 2.2 Add SQL highlighting to the editor on pages that need it, and verify a page with only Python exercises does not download it
- [ ] 2.3 Show query results as a table with the number of rows, and verify component tests cover rows, no rows, more than 100 rows, and the announced status
- [ ] 2.4 Add the explanations and lines from design decision 7 and the SQL versions of status messages in both languages, and verify a test triggers each error with the real SQLite, in an SQL exercise and through pandas
- [ ] 2.5 Verify browser tests in Chromium and WebKit cover running, checking, stopping a slow query, saved queries, and an SQL exercise that downloads no data package
- [ ] 2.6 Measure the page size of an SQL exercise, and verify the result is recorded in the README

## 3. Module 4 in English

- [ ] 3.1 Create the module file and write lesson 1, Tables and SELECT, with at least two exercises, and verify the lab tests pass
- [ ] 3.2 Write lesson 2, Filtering with WHERE, with at least two exercises, and verify an answer that uses `= NULL` fails the lab tests
- [ ] 3.3 Write lesson 3, Sorting and Calculating, with at least two exercises, and verify an answer without `ORDER BY` and one that loses decimals in a division fail the lab tests
- [ ] 3.4 Write lesson 4, Grouping and Totals, with at least two exercises, and verify an answer that counts missing values fails the lab tests
- [ ] 3.5 Write lesson 5, Joining Tables, with three exercises, and verify an answer without `ON` and one that loses rows without a match fail the lab tests
- [ ] 3.6 Write lesson 6, SQL and pandas Together, with at least two exercises, and verify the lab tests pass
- [ ] 3.7 Write the graded lab from design decision 10, and verify at least two different correct solutions pass, and that fixed values, a plain `JOIN`, and `COUNT(*)` each fail
- [ ] 3.8 Write the module quiz with at least 12 questions, two or more per lesson, and verify the content test passes with no problems
- [ ] 3.9 Check that nothing uses a concept before it is taught and that every result shown in a lesson matches the browser's SQLite and Python, and record the Module 4 concepts and the result in the authoring guide

## 4. Module 4 in Spanish

- [ ] 4.1 Add the new terms to the Spanish glossary, and verify every concept in the Module 4 concept list has an entry or is an SQL or Python name
- [ ] 4.2 Translate the six lessons, including explanations of English table and column names, and verify each has the same exercises and code as the English lesson
- [ ] 4.3 Translate module, lab, and quiz text and declare Spanish for the module, and verify the content test reports no missing text

## 5. Integration checks

- [ ] 5.1 Complete Module 4 in the real-content browser tests in each language, starting from the next link on the Module 3 quiz, and verify the outline shows all four modules as completed
- [ ] 5.2 Run axe and the 320-pixel overflow check on every Module 4 page in both languages, including a wide query result, and verify there are no violations
- [ ] 5.3 Run every check and all three browser suites, update the README and `HANDOFF.md`, and verify the results are recorded in the session notes

## Workflow follow-up

- Have a fluent Spanish speaker review Module 4 before it is announced.
- Try an SQL exercise on a real phone.
- Archive the change after all three parts are merged.
