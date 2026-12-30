# Proposal

## Why

Module 2 ends with students reading a CSV file and looping over its rows by hand. Module 3 shows how NumPy and pandas do the same work in a few lines, which every later analysis module depends on. The browser labs cannot load Python packages yet, so the platform needs that first.

## What Changes

- Publish Module 3, NumPy and pandas, in English and Spanish, built around one idea: work on a whole column at once instead of one row at a time.
  1. NumPy arrays
  2. First table in pandas
  3. Choosing rows and columns
  4. New columns and sorting
  5. Missing values
  6. Grouping and summarizing
  7. Module quiz and one graded lab, which answers questions about a small CSV file
- Let an exercise use NumPy or pandas. The packages are served by the course site and downloaded only when a student runs an exercise that needs them.
- Say that data tools are loading, and offer a retry if their download fails.
- Explain common NumPy and pandas mistakes in plain language: a column that does not exist, `and` or `or` between conditions, missing parentheses around conditions, columns or arrays of different lengths, and calculations on text.
- Show a notice when code tries to change a table in a way that pandas ignores. Today the runner hides that warning.
- Start every run with the original display settings of NumPy and pandas.

### Out of scope

- Joining tables (Module 4, with SQL), deeper cleaning and dates (Module 5), and charts (Module 6)
- Multidimensional NumPy arrays, random numbers, row labels other than the default ones, `apply`, and `lambda`
- Packages other than NumPy, pandas, and the ones pandas needs
- Larger data files. The current limits of 3 files and 10 KB each stay.
- Offline use, the placement quiz, and Modules 4 to 13

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browser-labs`: Exercises can use data packages, which load only when needed. Changes that pandas ignores are pointed out, display settings do not carry over between runs, and more errors are explained.
- `course-content`: The outline and the previous and next links cover Module 3.
- `localization`: Module 3 is available in both languages.

## Impact

- **Content:** new module, lessons, labs, and quiz in `src/content/`, plus the authoring guide and the Spanish glossary.
- **Code:** the Python runner, worker, and client in `src/python/`, the exercise component, the lab format in `src/course/`, the script that prepares the Python files, and the interface dictionaries.
- **Dependencies:** NumPy 2.4.6, pandas 3.0.2, python-dateutil, pytz, and six, in the versions that Pyodide 314.0.8 lists. They are downloaded while building and are not npm packages.
- **Download size:** the first pandas exercise downloads 7.9 MB more, on top of the 6.4 MB for Python. At 1.6 Mbit/s that adds about 40 seconds once. Lesson 1 needs only NumPy, which is 3.0 MB. Modules 1 and 2 download nothing new.
- **Build:** a build without the package files needs access to the Pyodide download server.
- **Saved progress:** the format does not change.
