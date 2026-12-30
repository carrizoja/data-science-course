# Design

## Context

See `proposal.md` for the motivation. These facts about the current code shape the approach:

- `src/python/runner.py` runs student code in a new namespace, but all runs share one file system. A file written in one run is still there in the next.
- A check can already call a student's function through `result.variables`. If the function raises an exception, the report has the type `check-error`, and the page shows no details.
- `input()` raises a `BaseException`, which the check runner does not catch. If a function calls it during a check, the page reports that Python stopped working.
- If `rerun` fails partway, the check usually reads a variable that was never created, so the page asks the student to keep a variable that is in their code.
- `validateCourse` requires every module to be complete, including its graded lab and quiz.

The decisions in the archived design of `add-course-platform-and-module-1` still apply. This document only adds to them.

## Goals / Non-Goals

**Goals:**

- Labs in later modules can use the same file support without changes.
- Labs without files work exactly as before.
- Every new lab is proven solvable, and hard-coded answers are proven to fail, by the existing lab test.

**Non-Goals:**

- Large datasets. Files are part of the page, so they must stay small. Module 3 decides how to deliver larger ones.
- Isolating files outside the working folder. Code that writes to another absolute path can leave a file until the worker restarts. Lessons never do this, and it affects only that student's page.

## Decisions

### 1. Files live in the lab folder

A lab may have a `files/` folder with `.csv` or `.txt` files. No entry in `lab.json` is needed: every file in the folder belongs to the lab. `exerciseData` reads them at build time and passes them to the component, as it does with `starter.py`.

The build and tests reject a lab with more than 3 files, a file over 10 KB, a file that is not valid UTF-8, or a name that is not lowercase letters, numbers, hyphens, or underscores plus the extension.

*Alternative:* put the contents in `starter.py` as a string. Rejected because students would not learn to open a file.
*Alternative:* download files when the code runs. Rejected because it adds a loading failure to handle, and the files are small.

### 2. One working folder, rebuilt before every execution

The files travel with each `run` or `check` request to the worker. Before every execution, including each rerun inside a check, the runner deletes and recreates one working folder, writes the files, and makes it the current folder. Student code then uses `open("sales.csv")`.

The runner does this in Python, so the same code works in the browser and in the Node.js lab tests.

*Alternative:* restart the worker for a clean file system. Rejected because starting Python takes seconds.

### 3. Checks can replace file contents

A new method, `result.rerun_with_files({"sales.csv": "..."})`, runs the code again with other contents for the named files. This is how CSV labs reject hard-coded answers. It fails for a name the lab does not include, so that a typo in a check is found by the lab test.

*Alternative:* add a `files` argument to `rerun`. Rejected because its arguments are the student's variable names, and a student may have a variable called `files`.

### 4. Student errors in checks are a separate problem type

`CheckProblem` gets a third type, `student-error`, that carries the same data as a failed run. The page shows it with the existing error component inside the failed check. The runner uses it in two cases:

- A check raises an exception whose traceback includes a line of the student's code. This includes `input()`.
- A check does not pass, and a rerun that it started ended with an error. This takes priority over `missing-variable`.

An exception with no student line, such as calling a function with the wrong number of parameters, stays a `check-error`. Lab messages must therefore state the function's name and parameters.

Text printed by a function while a check calls it is discarded, so it does not appear as output of the student's program.

### 5. The data is shown as plain text

The page shows each file in a labeled, scrollable, read-only area above the editor, in its raw form. Students need to see commas and stray spaces to understand what `csv` does and what to clean.

*Alternative:* show a formatted table. Rejected because it hides the parts the lessons teach.

### 6. Six lessons, with functions split in two

| Lesson | ID | Concepts introduced |
|---|---|---|
| 1. Functions | `functions` | `def`, calling, parameters, arguments, function body |
| 2. Functions That Return Values | `return-values` | `return`, `return` compared with `print()`, using a result, variables inside a function, `sum()`, `max()`, `min()`, `round()` |
| 3. Dictionaries | `dictionaries` | keys and values, reading, adding, and changing a value, `in`, looping over keys, counting with a dictionary |
| 4. Working with Text | `working-with-text` | methods, `strip()`, `lower()`, `upper()`, `replace()`, `split()`, f-strings |
| 5. Tables as Lists of Dictionaries | `tables` | rows and columns, looping over rows, `and`, `or`, `not`, filtering, totals per group |
| 6. Reading CSV Files | `csv-files` | CSV format, `import`, `with open(...)`, `csv.DictReader`, converting text to numbers, skipping empty values |

The module ID is `python-for-data`, and the graded lab is `python-for-data-lab`. These IDs are permanent after publishing.

Functions are the hardest step for many beginners, and every later lesson uses them. The first lesson only names and repeats steps. The second adds results. Lessons 1 and 2 each have three practice exercises, and the others have at least two.

*Alternative:* one functions lesson. Rejected because `return` and `print()` are easily confused when they are taught together with parameters.

### 7. The graded lab

Students receive a CSV file of about 20 rows with the sales of an invented café: `product`, `category`, `units`, and `price`. Some categories have extra spaces or mixed capital letters, and some units are empty. Students write a function that cleans a category, skip and count rows without units, and calculate income per category. The count makes the skipping visible to the checks, because treating an empty value as 0 gives the same income.

Checks call the function with new values and rerun the program with a different file. All data is invented for the course and names no real people or companies.

## Risks / Trade-offs

- [Functions are too hard at this point] → Two lessons, extra practice, and a trial with a beginner before Module 3. The Module 1 trial has not happened yet, so its findings may also change this module.
- [Changes to the runner break Module 1 labs] → The lab test runs every existing lab again. Existing runner tests stay unchanged.
- [File contents make pages larger] → Limits of 3 files and 10 KB each, enforced by the build.
- [English column names make Spanish lessons harder] → Use short, common words and explain them in the Spanish lesson.
- [A partly written module cannot be published] → Platform work, English content, and Spanish content are merged separately, each when complete. Until Spanish is complete, Spanish pages show English with a notice, which the site already supports.

## Migration Plan

1. Merge the platform work. Nothing changes for students except clearer errors.
2. Merge the complete English module with `"locales": ["en"]`.
3. Merge the Spanish translation with `"locales": ["en", "es"]`.

Every merge to `main` deploys the site after the tests pass. To undo a step, revert its pull request. Saved progress for unknown items must not cause errors, which task 5.3 checks.
