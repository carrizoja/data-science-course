# Proposal

## Why

People who have never programmed often abandon data science courses during setup, before they write any code. This change creates a bilingual course site where a beginner runs Python in the first lesson with nothing to install. It delivers one complete module, so the riskiest parts (browser labs and two languages) are proven before the remaining 12 modules are written.

## What Changes

- Create a static course site with Astro, React, and Tailwind, including a home page, a course outline, and lesson pages.
- Publish all content and interface text in English (default) and Spanish, with a language switch that keeps the student on the same lesson.
- Add browser labs where students edit and run Python, see output and errors, and get automatic checks with hints.
- Let students stop code that runs too long, and reset a lab to its starter code.
- Add module quizzes with immediate feedback and explanations.
- Save progress in the browser, with export, import, and reset. No account is needed.
- Publish Module 1, Python Basics, in both languages:
  1. Your first program
  2. Variables and types
  3. Making decisions
  4. Lists
  5. Loops
  6. Module quiz and one graded lab

### Out of scope

These are planned as later changes:

- Placement quiz (arrives with the rest of Foundations, when there are modules to skip to)
- Modules 2-13, phase mini projects, and the final project
- Downloadable notebook labs, which start with the deep learning module

These are not planned for the first version:

- Accounts, syncing between devices, certificates, payments, and student analytics

## Capabilities

### New Capabilities

- `course-content`: How modules and lessons are organized, displayed, and navigated.
- `localization`: English and Spanish content, language switching, and behavior when a translation is missing.
- `browser-labs`: Editing, running, stopping, resetting, and automatically checking Python code in the page.
- `quizzes`: Answering questions, scoring, and feedback.
- `learner-progress`: Saving, displaying, exporting, importing, and resetting progress on the student's device.

### Modified Capabilities

None. The project has no existing specs.

## Impact

- **Code:** New application. The repository currently holds only OpenSpec and agent configuration.
- **Dependencies:** Astro, React, Tailwind CSS, MDX, Pyodide (Python in the browser), a code editor component, and test tooling.
- **Development environment:** Current Astro (7.5.3) requires Node.js 22.23.4 or later. The development machine has 22.22.1, so Node.js must be updated first.
- **Hosting:** Static files only, with no backend or database. The hosting provider is not chosen yet.
- **Student download:** The core Python runtime is about 13 MB before compression, so labs must load it only when needed and show loading status.
- **Later modules:** Pyodide 314.0.8 lists NumPy, pandas, Matplotlib, SciPy, statsmodels, and scikit-learn, and SQLite was confirmed to work in a local test. PyTorch and TensorFlow are not listed, which supports using notebooks for deep learning.
