# Design

## Context

See `proposal.md` for the motivation. The decisions in the archived designs of Modules 1 and 2 still apply. These facts were checked on 2026-12-30 by running the course's `runner.py` in Node.js with Pyodide 314.0.8 and the real packages:

- The packages are not in the `pyodide` npm package, but `pyodide-lock.json` lists their file names and SHA-256 hashes. The five files on jsDelivr match those hashes.
- `loadPackage` does not reject when a package is damaged. It resolves with an empty list, and the later `import` fails.
- The first `import pandas` takes 2.3 s on the development computer. Later runs take less than 0.05 s.
- Comparing pandas or NumPy values gives a NumPy boolean, not a Python `bool`. The check runner reports it as a broken check.
- Display options set in one run remain in the next. `pd.reset_option("all")` raises an `ImportError` without Matplotlib, but `pd.reset_option("display")` works.
- `df[df["a"] > 1]["b"] = 0` changes nothing. pandas reports a `ChainedAssignmentError` warning with the student's line, but the runner silences all warnings.
- A missing column gives `KeyError: 'unit'`, the same type and form as a missing dictionary key.

## Goals / Non-Goals

**Goals:**

- Later modules can add a package by extending one list.
- Exercises without packages behave and download exactly as before.
- Students never wait for a package without being told.

**Non-Goals:**

- Loading any package a student imports. Only packages declared by the exercise are loaded.
- Resetting everything a run could change inside NumPy or pandas, such as replaced functions. Lessons never do this, and it lasts only until the page is reloaded.

## Decisions

### 1. Packages are served by the course site

`scripts/copy-pyodide.mjs` also puts the package files into the versioned `public/pyodide/<version>/` folder, where Pyodide looks for them by default. It takes names, dependencies, and hashes from `pyodide-lock.json`, downloads missing files from jsDelivr, and rejects a file whose hash is different. Files that are already present and correct are not downloaded again.

The script must also run before the unit tests, because the lab tests need the packages. Continuous integration keeps the files in its cache, keyed by the lock file.

*Alternative:* load packages from the CDN in the browser. Rejected because students would depend on a third party and send it their address, and the project already serves Python itself.
*Alternative:* commit the files. Rejected because each update would add about 8 MB to the repository permanently.

### 2. Each lab declares its packages

`lab.json` gets an optional `packages` list that accepts `"numpy"` and `"pandas"`. pandas brings NumPy with it. The list travels with each `run` and `check` request, and the lab test loads the same packages.

*Alternative:* find imports in the student's code. Rejected because the page could not say in advance what an exercise needs, and a typo or an unfinished line would change what is loaded.

### 3. The worker loads and imports packages before the code starts

Before sending `started`, the worker loads the declared packages that are not loaded yet and imports them. The import proves that the download worked, and it keeps the import time out of the run, where it would look like slow student code. A failure is reported as `load-failed`, which already keeps the code, offers a retry, and starts a new worker.

The client remembers which packages are loaded, so it shows the loading message again when an exercise needs a new one. That message mentions data tools. Stop works during loading, as it does today.

### 4. The runner accepts NumPy booleans from checks

A check may return a Python `bool` or a NumPy boolean. Any other type, such as a whole column of booleans, stays a `check-error`, so the lab test finds the mistake.

### 5. Display settings are reset before every execution

If pandas or NumPy is already imported, the runner restores the display options of both. It does this next to the reset of the working folder, so it also applies to reruns inside checks.

### 6. Ignored changes are shown as a notice

The runner records only `ChainedAssignmentError` warnings that point to the student's code and keeps ignoring all others. Results get a `notices` list with a type and a line. The page shows a plain explanation below the output, for runs and checks. A notice does not make a check fail; the checks judge the result.

*Alternative:* show all warnings. Rejected because most are written for library developers.
*Alternative:* turn this warning into an error. Rejected because the code would then behave differently from Python on a computer.

### 7. Errors say which library raised them

A `PythonError` gets an optional `library`, `"numpy"` or `"pandas"`, set when the traceback ends inside that package. `explainError` uses it to tell a missing column from a missing dictionary key. The other mistakes are recognized by type and message:

| Mistake | Python's error |
|---|---|
| Column does not exist | `KeyError` from pandas, or `AttributeError` for `df.name` |
| `and`, `or`, `not`, or `if` with a whole column | `ValueError`, "The truth value of a … is ambiguous" |
| No parentheses around conditions joined with `&` or `\|` | The same `ValueError`, or `TypeError` with "Cannot perform 'rand_'", "'ror_'", "ufunc 'bitwise_and'" or "'bitwise_or'", or, from pandas, "unsupported operand type(s) for \|" or "&" |
| Different lengths | `ValueError`, "could not be broadcast" or "Length of values" |
| Calculation on text | `TypeError`, "Cannot perform reduction" |

Which error missing parentheses cause depends on the column types. Because one of them is also the error for `and`, both mistakes share one explanation: use `&` or `|`, and put each condition in parentheses. Errors raised inside NumPy's compiled code have no NumPy file in the traceback, so they are recognized by their message.

A test triggers each one with the real packages, so a new version that changes a message is noticed.

### 8. Six lessons, with one on NumPy

| Lesson | ID | Concepts introduced |
|---|---|---|
| 1. NumPy Arrays | `numpy-arrays` | packages, `import ... as`, arrays, calculating on every value, comparing every value, `sum()`, `mean()`, `min()`, `max()` as methods, counting `True` values |
| 2. Your First DataFrame | `first-dataframe` | DataFrame, Series, `pd.read_csv()`, `head()`, `shape`, `info()`, column types, choosing one column, `describe()` |
| 3. Choosing Rows and Columns | `rows-and-columns` | several columns, filtering with a condition, `&`, `\|`, parentheses around conditions, `.loc` with a condition and a column |
| 4. New Columns and Sorting | `new-columns-and-sorting` | adding a calculated column, changing values with `.loc`, text methods with `.str`, `sort_values()`, `ascending` |
| 5. Missing Values | `missing-values` | `NaN`, `isna()`, counting missing values, how calculations skip them, `dropna()`, `fillna()`, when each is right |
| 6. Grouping and Summarizing | `grouping` | `value_counts()`, `groupby()` with one column, `sum()`, `mean()`, `count()`, sorting a summary |

The module ID is `numpy-and-pandas`, and the graded lab is `numpy-and-pandas-lab`. These IDs are permanent after publishing.

NumPy gets one lesson because students need its main idea, calculating on many values at once, and will mostly use it through pandas. Each lesson compares the new tool with the loop from Module 2 where one exists. Every lesson has at least two practice exercises, and lesson 3 has three.

Lessons print single results or whole tables. They do not print a Python list of NumPy numbers, because it shows text such as `np.int32(6)`.

*Alternative:* two NumPy lessons. Rejected because multidimensional arrays are not needed before the machine learning modules.

### 9. The graded lab

Students receive a CSV file of about 40 rows with the trips of an invented bike rental service: `station`, `member`, `minutes`, and `price`. Some minutes are missing. Students count and remove the rows without minutes, add a column with the price per minute, find the average minutes per station, and sort the stations from longest to shortest.

Checks rerun the program with another file. They compare numbers with a small tolerance and accept a summary as a Series or a DataFrame, so that different correct solutions pass.

## Risks / Trade-offs

- [The first pandas run is slow on a weak connection] → A specific loading message, NumPy alone in lesson 1, and a measurement recorded in the README. Later visits use the browser cache.
- [Phones run out of memory] → Python's memory stayed at 79 MB in the experiment. Include a pandas exercise in the pending test on a real phone.
- [The Pyodide download server is unavailable during a build] → The build fails before publishing and the live site is not affected. The cache in continuous integration makes this rare.
- [A Pyodide update changes pandas] → Versions are pinned, and the lab and error tests run with the real packages.
- [Lab tests become slower] → Load the packages once per test file and reuse them.
- [Modules 1 and 2 have not been tried by a beginner] → Keep that trial on the owner's list. Its findings may change the pace of this module.

## Migration Plan

1. Merge the platform work. Nothing changes for students, because no exercise uses packages yet.
2. Merge the complete English module with `"locales": ["en"]`.
3. Merge the Spanish translation with `"locales": ["en", "es"]`.

Every merge to `main` deploys the site after the tests pass. To undo a step, revert its pull request.
