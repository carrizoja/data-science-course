# Course content authoring guide

Course content lives in `src/content/`. Browser tests use a separate sample course in `tests/fixtures/content/`, so editing real lessons does not break them.

Rules that span several files (complete translations, listed exercises, quiz coverage, used labs) are checked by `validateCourse` in `src/course/validate.ts`. `npm test` runs the content test for the real course (`tests/unit/course/content.test.ts`) and the lab tests (`tests/unit/labs/labs.test.ts`). `npm run build` stops when the content is incomplete.

## Folder layout

```
src/content/
├── modules/<module-id>.json
├── lessons/<locale>/<module-id>/<lesson-id>.mdx
├── labs/<lab-id>/
│   ├── lab.json
│   ├── starter.py                (.sql in SQL labs, like the other code files)
│   ├── solution.py
│   ├── checks.py
│   ├── files/<data>.csv          (optional)
│   ├── accepted/<alternative>.py
│   └── rejected/<wrong>.py
└── quizzes/<module-id>.json
```

IDs are lowercase words joined with hyphens. Content IDs are permanent: saved progress refers to them, so never rename a module, lesson, lab, exercise, or quiz ID after publishing it.

## Module file

`modules/<module-id>.json` defines one module. Its fields:

- `order`: position in the course. Must be unique.
- `locales`: languages in which the whole module is published. `"en"` is required. Start a new module with `["en"]` and add `"es"` only when every text is translated.
- `title` and `summary`: `{ "en": "...", "es": "..." }`. Start with `en` only.
- `lessons`: ordered list of `{ "id", "minutes" }`. Lesson IDs must not be `lab` or `quiz`.
- `gradedLab`: `{ "id", "minutes" }`. The lab's `kind` must be `"graded"`.
- `quiz`: `{ "minutes" }`. Duration lives in the module file so both languages show the same time.

## Lesson files

One MDX file per lesson and language at `lessons/<locale>/<module-id>/<lesson-id>.mdx`.

Front matter:

```mdx
---
title: Variables and Types
description: Store values in names and work with numbers and text.
goals:
  - Store values in variables.
  - Add, subtract, multiply, and divide numbers.
---
```

- `title`, `description`, and at least one goal are required. The page shows them before the lesson body.
- Write the lesson body as short sections with headings, small examples, and expected output.
- Use fenced code blocks with `python` as the language.
- Embed practice exercises with `<Exercise id="lab-id" />`. Every lesson needs at least one, and every language of the lesson must embed the same exercise IDs.
- A graded lab must not be embedded in a lesson.

## Lab files

Each lab is a folder at `labs/<lab-id>/`.

- `lab.json`: `kind` is `"practice"` or `"graded"`; `title`, `instructions`, `hints` (at least one), and `messages` are localized text. Every message key must match a check ID.
- `language`, `packages`, and `database` in `lab.json` are optional. See the sections below.
- `starter.py`: the code in the editor. It must fail at least one check.
- `solution.py`: one correct solution that passes every check.
- `checks.py`: Python functions, one per check:
  - A check takes `result` and returns `True` or `False`.
  - The check ID is the function name with underscores changed to hyphens: `prints_total` becomes `prints-total`.
  - Names that start with `_` are helpers and are not checks.
  - `result` has `output` (printed text), `variables` (the student's variables), `tree` (the parsed syntax tree, for exercises that require a specific technique), `error`, and `rerun(**values)`.
  - `rerun(name=value)` runs the student's code again with a different starting value for a top-level variable. Use it in decision and loop exercises so a hard-coded answer fails. The variable must be assigned at the top level of the code, such as in the starter.
  - `result.variables["name"]` also returns the student's functions, so a check can call them: `result.variables["average"]([2, 4]) == 3`. Call each function with more than one set of values. Text it prints during a check is not shown to the student and is not in `result.output`. To check that text, capture it as `_printed` does in `labs/greeting-function-practice/checks.py`.
  - `rerun_with_files({"sales.csv": "..."})` runs the student's code again with other contents for a data file. Use it in every lab with data files so that an answer copied from the file fails.
  - Every check starts with the lab's original files. After a rerun, files have the contents of that rerun until the check ends.
  - If the student's code fails while a check uses it, the page shows the error and the line. A wrong number of parameters has no such line, so the check's message must state the function's name and parameters.
  - Checks for arrays and tables: see "Labs with NumPy and pandas" below.
  - Checks judge results, not the exact code. Return a boolean; the page shows the matching message from `lab.json` in the student's language.
- `files/`: optional data files. The page shows them above the editor as plain text, and the code opens them by name, such as `open("sales.csv")`. A lab can have at most 3 files of up to 10,000 bytes each, in UTF-8. Names use lowercase letters, numbers, hyphens, or underscores and end in `.csv` or `.txt`. All languages share the same files, so write them in English and explain the column names in the Spanish text. Use invented data that names no real people or companies.
- `accepted/`: at least one more correct solution that passes every check. It should use a different approach from `solution.py`.
- `rejected/`: at least one wrong solution that runs without errors but fails at least one check. For decision and loop exercises, include a hard-coded answer. When a check reruns the code, compare the printed output too, and include an answer that calculates the variables but prints fixed values.

`input()` does not work in exercises because Python runs in a worker. Put the starting values in the starter code and let students use variables instead. Module 1 students have not learned functions, so Module 1 exercises must not require defining functions or use function calls other than the ones taught in the lessons.

### Labs with NumPy and pandas

- Add `"packages": ["numpy"]` or `"packages": ["pandas"]` to `lab.json`. `pandas` includes NumPy. Without this entry, `import` fails in the exercise and in the lab test. The student downloads the packages the first time they run an exercise that declares them: about 3 MB for NumPy and 8 MB for pandas. Choose `numpy` when the exercise does not need pandas.
- A check can return a comparison of single values, such as `result.variables["total"] == 7`. Comparing a whole column gives a column, which is not an answer. Use `list(column) == [...]`, or `.all()` on the comparison.
- Compare decimal numbers with a tolerance, for example `abs(value - 2.5) < 0.001`, because the last digits can differ between correct solutions.
- Give starting arrays through `rerun(units=np.array([1, 5]))`, and tables through `rerun_with_files`. A check that needs an array must import NumPy itself.
- Accept different correct results when the instructions allow them, such as a Series or a DataFrame, or rows in another order.
- When a line changes only a copy of a table, such as `df[df["units"] > 3]["price"] = 0`, the page shows a notice with the line. The notice does not make a check fail, so a check must look at the table itself.
- Display settings of both packages return to their defaults before every run.
- Printing a Python list of NumPy numbers shows text such as `np.int32(6)`. Print single numbers, arrays, or tables instead.

### Labs with a database

The CSV files of these labs become the tables of an SQLite database. The page shows the tables with their column types instead of the files.

- For an SQL exercise, add `"language": "sql"` to `lab.json`, and write `starter.sql`, `solution.sql`, and `.sql` files in `accepted/` and `rejected/`. The student writes one query without any Python. `checks.py` stays in Python. SQL labs cannot declare `packages`.
- For a Python exercise that opens a database, add `"database": "shop.db"`. The code opens it with `sqlite3.connect("shop.db")`, and cannot open the CSV files. Add `"packages": ["pandas"]` for `pd.read_sql`.
- The table has the name of the file: `orders.csv` becomes `orders`. Table and column names use lowercase letters, numbers, and underscores, and cannot be SQL keywords such as `order` or `group`.
- Values cannot contain quotes or commas. An empty value is `NULL`.
- A column is `INTEGER` when every value is a whole number, `REAL` when every value is a number, and `TEXT` otherwise. Codes that start with zero, such as `007`, are text. Reruns keep the types of the original file.
- A query can only read, and only one runs at a time. Checks receive at most 1,000 rows, and the page shows the first 100.

In checks of SQL labs:

- `result` has `columns` (names), `rows` (a list of tuples, with `None` for `NULL`), `query` (the text), `error`, and `rerun_with_files`. It has no `output`, `variables`, `tree`, or `rerun`.
- `same_rows(result, [("Ana", 3), ("Luis", None)])` compares the rows in any order, with a small tolerance for decimals. Use `ordered=True` only when the instructions ask for an order: without `ORDER BY`, a correct query can return the rows in any order.
- Use `rerun_with_files` with other rows in every lab, and put a query with fixed values in `rejected/`.
- Check column names only when the instructions ask for them.

## Quiz files

The page shows quiz options in the order they have in the file. Vary the position of the correct answer: the content test fails when more than 40 percent of a quiz's answers share one position.

## Beginner-friendly style

- Write for someone who has never programmed. Use short sentences, common words, and active voice. Address the reader as "you".
- Introduce one idea at a time. Explain every new term the first time it appears.
- Never use a concept before the lesson that teaches it. Keep the concept list below up to date.
- Show complete, small examples with the output the student will see.
- Keep code short and readable. Use lowercase variable names with underscores.
- Explain errors in plain language when they first appear; tell the student what to look for.
- Avoid idioms, jokes, and cultural references that are hard to translate.
- Code is not translated. Keywords, identifiers, printed values used by checks, and comments in code examples stay in English.

## Updating both languages

1. Write the English lesson, labs, and quiz first with `"locales": ["en"]`.
2. To publish Spanish, add `"es"` to the module's `locales` and add:
   - Spanish files at `lessons/es/<module-id>/<lesson-id>.mdx`, with the same `<Exercise>` IDs and code examples.
   - Spanish text in `modules/<module-id>.json` (`title`, `summary`).
   - Spanish text in every `lab.json` (`title`, `instructions`, `hints`, `messages`).
   - Spanish text in `quizzes/<module-id>.json` (`prompt`, option `text`, `explanation`).
3. Do not translate code, file names, IDs, variable names used by checks, or Python output. Starter code, solutions, and checks are shared by all languages, so an exercise behaves the same in both.
4. Use neutral Spanish and address the reader as "tú", as `src/i18n/es.ts` does. Keep terms consistent with the [Spanish glossary](GLOSSARY.md).
5. Run `npm test` and `npm run build`. A declared language with missing text fails the content test and the build.
6. Until a module is complete in Spanish, keep it out of `locales`: Spanish addresses then show the English content with a notice.

## Concept list

Concepts introduced in each lesson, in teaching order. Content may use a concept only in the lesson where it appears or a later one.

Checked on 2026-12-29: every Module 1 lesson, practice lab, graded lab, and quiz question uses only concepts introduced in its lesson or earlier. No lesson, lab, or quiz uses functions, `input()`, `and`/`or`/`not`, or other concepts from later modules.

| Lesson | Concepts introduced |
|---|---|
| 1. Your First Program (`first-program`) | program, running code, `print()` with one value, strings and quotes, numbers, comments `#`, reading an error message |
| 2. Variables and Types (`variables-and-types`) | variables and assignment `=`, integers, floats, strings, arithmetic `+ - * /` and parentheses, joining strings with `+`, `print()` with several values, `type()`, converting with `str()`, `int()`, `float()` |
| 3. Making Decisions (`making-decisions`) | booleans `True` and `False`, comparisons `== != < > <= >=`, `if`, `elif`, `else`, indentation and blocks |
| 4. Lists (`lists`) | list literals, printing a list, indexing from 0, last item with `-1`, `len()`, changing an item, `append()` |
| 5. Loops (`loops`) | `for` over a list, `range()`, accumulator pattern, `if` inside a loop, `while` loop, updating a counter |

Module 2, Python for Data. Checked on 2026-12-30: every lesson, practice lab, graded lab, and quiz question uses only concepts introduced in its lesson or earlier. Nothing uses classes, comprehensions, `lambda`, `try`, `+=`, or writing files.

| Lesson | Concepts introduced |
|---|---|
| 1. Functions (`functions`) | `def`, function body, calling a function, parameters and arguments, several parameters, `TypeError` for a missing argument |
| 2. Functions That Return Values (`return-values`) | `return`, `return` compared with `print()`, `None`, leaving a function early, variables inside a function, `sum()`, `max()`, `min()`, `round()` |
| 3. Dictionaries (`dictionaries`) | dictionary literals, keys and values, reading a value, `KeyError`, changing a value and adding a key, `in` for keys, looping over keys, empty dictionary `{}`, counting with a dictionary |
| 4. Working with Text (`working-with-text`) | methods, `upper()`, `lower()`, `strip()`, storing the result of a method, calling a method on a result, `replace()`, empty string, `split()`, f-strings |
| 5. Tables as Lists of Dictionaries (`tables`) | rows and columns, list of dictionaries, reading a value with `table[0]["column"]`, looping over rows, single quotes inside an f-string, filtering, `and`, `or`, `not`, totals per group |
| 6. Reading CSV Files (`csv-files`) | CSV format, modules and `import`, `with open(...) as file`, `csv.DictReader`, `FileNotFoundError`, converting text from a file, storing rows in a list, skipping empty values |

Module 3, NumPy and pandas. Checked on 2026-12-30: every lesson, practice lab, graded lab, and quiz question uses only concepts introduced in its lesson or earlier, and every output shown in a lesson matches the browser's Python. Nothing uses joins, charts, dates, `apply`, `lambda`, or row labels other than the default ones and the group names of a summary.

| Lesson | Concepts introduced |
|---|---|
| 1. NumPy Arrays (`numpy-arrays`) | packages, `import ... as`, `np.array()`, one type for all values, calculating on every value, calculating with two arrays, `ValueError` for different lengths, `sum()`, `mean()`, `min()`, `max()` as methods, comparing every value, counting `True` values |
| 2. Your First DataFrame (`first-dataframe`) | DataFrame, `pd.read_csv()`, row numbers, `head()`, `shape`, `info()`, column types, choosing one column, Series, `KeyError` for a column, `describe()` |
| 3. Choosing Rows and Columns (`rows-and-columns`) | list of columns, filtering with a condition, `&`, `|`, parentheses around conditions, ambiguous `ValueError`, naming a condition, `.loc` with a condition and a column |
| 4. New Columns and Sorting (`new-columns-and-sorting`) | calculated column, `.str` methods, changing values with `.loc`, a change that is lost, `sort_values()`, arguments with a name, `ascending=False` |
| 5. Missing Values (`missing-values`) | `NaN`, `isna()`, counting gaps, how calculations skip gaps, `count()`, `dropna()`, `subset`, `fillna()`, deciding what a gap means |
| 6. Grouping and Summarizing (`grouping`) | `value_counts()`, `groupby()` with one column, reading a value of a summary by name, grouping a calculated column, sorting a summary |

Error messages in lessons must match the browser's Python. For example, a missing file shows `[Errno 44]` there and `[Errno 2]` on most computers.
