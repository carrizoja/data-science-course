# Proposal

## Why

Module 3 ends with students answering questions about one table. Real data is usually split across several tables in a database, and SQL is the common way to read it. The browser labs only run Python, so the platform needs SQL exercises first.

## What Changes

- Publish Module 4, SQL and Joining Tables, in English and Spanish:
  1. Tables and `SELECT`
  2. Filtering with `WHERE`, including `NULL`
  3. Sorting and calculated columns
  4. Grouping and totals
  5. Joining tables with `JOIN` and `LEFT JOIN`
  6. SQL from Python, and joining in pandas with `merge`
  7. Module quiz and one graded lab, which answers a question about two tables with one query
- Add SQL exercises. The student writes plain SQL in an editor with SQL highlighting, runs it, and sees the result as a table. Hints, checks, reset, stop, and saved code work as in Python exercises.
- Show the tables of the exercise's database above the editor, with column names, types, and rows.
- Explain common SQL mistakes in plain language, such as a misspelled table or column, an ambiguous column, an unfinished query, and text in double quotes.
- Let a Python exercise open the same kind of database, for lesson 6.

### Out of scope

- Creating or changing tables, and running several statements at once
- Subqueries, `WITH`, `HAVING`, `CASE`, `UNION`, window functions, and right and full joins
- Joining more than two tables in one query
- Notices for queries that run but probably do not mean what the student wanted, such as a `JOIN` without `ON`. Lessons and checks cover these.
- Database systems other than SQLite, and connecting to a database server
- Deeper cleaning and dates (Module 5), and charts (Module 6)

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browser-labs`: Exercises can be written in SQL, with tables shown next to the exercise, results shown as a table, and SQL errors explained. Python exercises can open a database.
- `course-content`: The outline and the previous and next links cover Module 4.
- `localization`: Module 4 is available in both languages.

## Impact

- **Content:** new module, lessons, labs, and quiz in `src/content/`, plus the authoring guide and the Spanish glossary.
- **Code:** the Python runner, worker, and client in `src/python/`, the exercise component and editor, the lab format in `src/course/`, the lab test, and the interface dictionaries.
- **Dependencies:** one new npm package, `@codemirror/lang-sql`, for highlighting. SQLite 3.39.0 is already part of the Python that the site serves.
- **Download size:** SQL exercises download nothing beyond Python. Lesson 6 needs pandas, which Module 3 already uses. Pages with an SQL editor load some extra JavaScript, which is measured in the tasks.
- **Saved progress:** the format does not change.
- **Existing labs:** no changes. A lab without a language stays a Python lab.
