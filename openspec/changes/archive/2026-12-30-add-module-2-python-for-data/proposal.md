# Proposal

## Why

Module 1 ends with a loop over one list of numbers. Module 3 will start with NumPy and pandas, where data is a table read from a file. Students need a step in between: functions, data with named fields, and a first real file. The browser labs also cannot give an exercise a data file yet, which this module and later ones need.

## What Changes

- Publish Module 2, Python for Data, in English and Spanish, built around one idea: a table is a list of dictionaries.
  1. Functions
  2. Functions that return values
  3. Dictionaries
  4. Working with text
  5. Tables as lists of dictionaries
  6. Reading CSV files
  7. Module quiz and one graded lab, which cleans and summarizes a small CSV file
- Let an exercise include small data files that students can view on the page and open from Python.
- Start every run and check with the exercise's original files, so files from earlier runs do not remain.
- Show the student's own error when their code fails while a check is using it, instead of only saying that the check failed.
- Explain four more errors in plain language: missing dictionary key, missing file, unknown attribute or method, and unknown module.

### Out of scope

- NumPy, pandas, and any other package that is not in Python's standard library (Module 3)
- Students uploading or downloading files
- Classes, comprehensions, `lambda`, `try`/`except`, and writing files
- The placement quiz and Modules 3 to 13

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browser-labs`: Exercises can include data files, runs start with the original files, checks use more than one set of data for functions and files, errors raised during checks are shown, and more errors are explained.
- `course-content`: The outline and the previous and next links cover more than one module.
- `localization`: Module 2 is available in both languages. Data files are shared and stay in English.

## Impact

- **Content:** new module, lessons, labs, and quiz in `src/content/`, plus the authoring guide and the Spanish glossary.
- **Code:** the Python runner, worker, and client in `src/python/`, the exercise component, content loading and validation in `src/course/`, and the interface dictionaries.
- **Tests:** unit and lab tests for files and errors, and real-content browser tests, which currently cover Module 1 only.
- **Dependencies and download size:** no new packages. The `csv` module is part of Python's standard library.
- **Saved progress:** the format does not change. Students who finished Module 1 keep it.
