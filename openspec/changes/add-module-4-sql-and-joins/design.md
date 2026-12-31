# Design

## Context

See `proposal.md` for the motivation. The decisions in the archived designs of Modules 1 to 3 still apply. These facts were checked on 2026-12-31 in Node.js with Pyodide 314.0.8 and the package files that the site serves:

- `sqlite3` is included, with SQLite 3.39.0. It needs no extra download, and creating a small database takes less than a millisecond.
- `PRAGMA query_only=on` is not a protection, because the query itself can turn it off. An authorizer that allows only reading rejects `DELETE`, `DROP`, `CREATE`, `PRAGMA`, and `ATTACH`, and still allows grouping and functions.
- By default SQLite accepts text in double quotes. `setconfig(SQLITE_DBCONFIG_DQS_DML, False)` turns it into "no such column".
- SQL errors have no line number. Many quote the word where SQLite noticed the problem, such as `near "customers"` for `FORM customers`.
- An empty query or a comment gives no error and no result. Two statements give "You can only execute one statement at a time."
- `JOIN` without `ON` returns every combination, `= NULL` returns nothing, a column that is not in `GROUP BY` gets a value from some row, and `5/2` is `2`. None of these is an error.
- Rows of a join came back in a different order from the table when the query had no `ORDER BY`.
- `pd.read_sql` works with a `sqlite3` connection without warnings. Its errors are a `DatabaseError` that ends with SQLite's message.
- A database file in the working folder can be opened by name, and it can be replaced while an earlier connection is still open.

## Goals / Non-Goals

**Goals:**

- SQL exercises reuse the worker, the client, saved progress, and the check format.
- Existing labs and their behavior do not change.
- Later modules can use a database in Python exercises.

**Non-Goals:**

- A general system for exercise languages. There are two: Python and SQL.
- Protecting the database in Python exercises. Student code there can do anything, and every run starts with a new one.

## Decisions

### 1. SQL runs in SQLite inside the existing Python worker

The worker gets the language with each request, and the runner executes the query through `sqlite3`. Loading, stopping, crashes, and retries stay the same.

*Alternative:* a separate SQLite build for JavaScript. Rejected because checks are written in Python, it would be a second runtime to serve and update, and lesson 6 needs SQLite in Python anyway.
*Alternative:* DuckDB, which Pyodide also lists. Rejected because it is another download and beginners do not need its features.

### 2. A lab states its language

`lab.json` gets an optional `language`, `"python"` or `"sql"`, with Python as the default. SQL labs use `starter.sql`, `solution.sql`, and `.sql` files in `accepted/` and `rejected/`. `checks.py` stays Python. SQL labs cannot declare `packages`.

*Alternative:* `pd.read_sql("...")` in Python exercises. Rejected because beginners would face two languages at once, and errors would point to the Python line instead of the query.

### 3. Tables come from CSV files

Each CSV file in `files/` becomes a table with the name of the file. Authors keep the format they know, and `rerun_with_files` works without changes. The limits of 3 files and 10 KB each stay.

- Column types come from the original file: `INTEGER` if every value is a whole number, `REAL` if every value is a number, and `TEXT` otherwise. Empty values become `NULL` and do not affect the type. Reruns keep the types of the original file, so other rows cannot change how a query calculates.
- The build works out the types once and sends them with the exercise, because the page shows them too. The lab test uses the same function.
- The content test rejects table and column names that are SQL keywords or need quotes, and rows with a wrong number of values.

*Alternative:* a `schema.sql` file per lab. Rejected because authors would write every table twice, once for the page and once for the database.

### 4. A query is run once, read-only, with a row limit

For every run and rerun, the runner creates a database in memory, fills it, turns off double-quoted text, and sets an authorizer that allows only `SELECT`, reading, functions, and recursion. It fetches at most 1,000 rows. The page shows the first 100. A single value is cut after 200 characters on the page.

The result has `columns`, `rows`, and whether more rows exist. It travels in a new optional `table` field of `RunResult`, next to the printed output that Python exercises use.

### 5. Results and exercise tables share one component

A `DataTable` component renders a real HTML table with a caption, column headers, and its own scroll area that the keyboard can reach. `NULL` is shown as text in a different style, so it cannot be confused with the word in a text column. Exercise tables also show the column types, and they are part of the built page, so they are readable without JavaScript.

The status line announces the number of rows. Messages that mention Python, such as the loading message and the endless loop warning, get an SQL version.

### 6. Checks receive the result of the query

In SQL labs, `result` has `columns`, `rows`, `query`, `error`, and `rerun_with_files`. `output`, `variables`, `tree`, and `rerun` are not available, and using them is a broken check that the lab test finds.

The runner offers one helper, `same_rows(result, expected, ordered=False)`. It ignores row order unless asked and compares decimal numbers with a small tolerance. Every SQL lab must rerun the query with other rows, so a query with fixed values fails.

Instructions that need a certain column name say so. Otherwise checks compare values, not names.

### 7. SQL errors have their own explanations

`PythonError` gets an optional `sql` field, set when SQLite reported the error, directly or through pandas. The page then shows only SQLite's message, without a Python type name. Explanations are chosen by message:

| Mistake | SQLite's message |
|---|---|
| Unknown table | `no such table: …` |
| Unknown column, or text without quotes or in double quotes | `no such column: …` |
| Unknown function | `no such function: …` |
| Column in both tables | `ambiguous column name: …` |
| Syntax error | `near "…": syntax error` |
| Unfinished query | `incomplete input` |
| Missing closing quote | `unrecognized token: …` |
| Summary function in `WHERE` | `misuse of aggregate …` |
| Changing data | `not authorized` |
| Two queries | "You can only execute one statement at a time." |

The line is the one that contains the quoted word, but only when the word appears once in the query. An unfinished query points to its last line. Otherwise no line is shown, because a wrong line is worse than none.

In Python exercises the error keeps the line of the Python code, and the explanation is the one for SQL.

A test triggers each one with the real SQLite, so a new version that changes a message is noticed.

### 8. Python labs can declare a database

A Python lab can set `"database": "shop.db"`. Its CSV files then become tables of a database file in the working folder instead of being files that the code can open. The folder reset that runs before every execution also replaces the database.

*Alternative:* let students create the database from CSV files with `to_sql`. Rejected because writing tables is out of scope, and a real project starts with an existing database.

### 9. Six lessons, with SQL first and Python last

| Lesson | ID | Concepts introduced |
|---|---|---|
| 1. Tables and SELECT | `tables-and-select` | database, table, column types, query, `SELECT`, `FROM`, `*`, choosing columns, `LIMIT`, semicolon, SQL comments, reading an SQL error |
| 2. Filtering with WHERE | `filtering-with-where` | `WHERE`, comparisons with `=` and `<>`, single quotes for text, `AND`, `OR`, `NOT`, parentheses, `NULL`, `IS NULL`, `IS NOT NULL`, why `= NULL` finds nothing |
| 3. Sorting and Calculating | `sorting-and-calculating` | `ORDER BY`, `DESC`, two sort columns, calculated columns, `AS`, `ROUND()`, division of whole numbers |
| 4. Grouping and Totals | `grouping-and-totals` | `COUNT(*)`, `COUNT(column)`, `SUM()`, `AVG()`, `MIN()`, `MAX()`, `GROUP BY`, which columns may appear next to a summary |
| 5. Joining Tables | `joining-tables` | why data is split, keys, `JOIN ... ON`, `table.column`, a missing `ON`, rows without a match, `LEFT JOIN`, repeated rows |
| 6. SQL and pandas Together | `sql-and-pandas` | `sqlite3.connect()`, text over several lines with `"""`, `pd.read_sql()`, `merge()` with `on` and `how="left"`, when to use each tool |

The module ID is `sql-and-joins`, and the graded lab is `sql-and-joins-lab`. These IDs are permanent after publishing.

Each lesson compares the SQL with the pandas code from Module 3 where one exists. Lessons 1 to 5 use only SQL exercises. Every lesson has at least two practice exercises, and lesson 5 has three. The queries that run but give a misleading result, listed in the context above, are each shown in a lesson with their output.

Lesson examples use `sql` as the code language, and their results are shown as tables. Keywords are written in capital letters, but checks do not require it.

*Alternative:* start with `merge` in pandas and then teach SQL. Rejected because joins are easier to see in SQL, where both tables and the matching columns are named in the query.

### 10. The graded lab

Students receive two tables of an invented library service: `branches`, with `branch_id`, `name`, and `saturday`, and `loans`, with `loan_id`, `branch_id`, and `days`. A loan that is not returned yet has no `days`, and one branch has no loans.

With one query, students list each branch that opens on Saturday, its number of returned loans, and the average days rounded to one decimal, sorted from most to fewest returned loans. It needs `LEFT JOIN`, `WHERE`, `GROUP BY`, `COUNT(column)`, `AVG`, `ROUND`, and `ORDER BY`. A branch without loans must appear with 0.

Checks report separately on the branches listed, the counts, the averages, and the order, so students can see which part is wrong.

## Risks / Trade-offs

- [The platform part is larger than in Module 3] → It is its own pull request, with fixture labs, before any lesson is written.
- [The word in an error message is after the real mistake] → The explanation says to look just before it as well, and no line is shown when it is not certain.
- [Students meet another database with different rules] → Lesson 1 says that the course uses SQLite and that the basic queries are nearly the same elsewhere. Lessons do not depend on behavior that only SQLite has, except where they warn about it.
- [Wide tables on small screens] → Tables scroll inside their own area, and the 320-pixel test covers one.
- [The SQL highlighter makes every exercise page larger] → Load it only on pages with an SQL exercise, and measure the page size.
- [Lesson 6 introduces two tools] → It uses tables and queries that students already know from lesson 5.
- [Modules 1 to 3 have not been tried by a beginner] → Keep that trial on the owner's list. Its findings may change the pace of this module.

## Migration Plan

1. Merge the platform work. Nothing changes for students, because no exercise uses SQL yet.
2. Merge the complete English module with `"locales": ["en"]`.
3. Merge the Spanish translation with `"locales": ["en", "es"]`.

Every merge to `main` deploys the site after the tests pass. To undo a step, revert its pull request.
