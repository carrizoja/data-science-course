# Spec Delta

## ADDED Requirements

### Requirement: Exercises can include data files
An exercise SHALL be able to include small text data files. The page SHALL show each file's name and contents next to the exercise, and the student's code SHALL be able to open each file by its name.

#### Scenario: Student looks at the data
- **WHEN** a student opens an exercise that includes `sales.csv`
- **THEN** the name and contents of `sales.csv` are shown without running any code
- **AND** the contents can be reached and scrolled with the keyboard

#### Scenario: Student reads the file
- **WHEN** the student runs code that opens `sales.csv` and prints its first line
- **THEN** the printed line matches the first line shown on the page

#### Scenario: Exercise has no files
- **WHEN** a student opens an exercise without data files
- **THEN** no file area is shown

### Requirement: Errors during checks are shown
When the student's code fails while a check is using it, the failed check SHALL show Python's error, the line in the student's code, and the plain explanation that a run would show.

#### Scenario: Function fails when a check calls it
- **WHEN** a check calls a student's function with an empty list and line 2 of the student's code divides by zero
- **THEN** that check is shown as not passed, with the division-by-zero error and line 2
- **AND** the other checks still report their own results

#### Scenario: Code fails with other data
- **WHEN** a check runs the student's code with a different data file and the code raises an error
- **THEN** the failed check shows that error
- **AND** it does not say that a variable is missing

## MODIFIED Requirements

### Requirement: Each run starts clean
Each run and check SHALL start with no variables or definitions from earlier runs or other exercises, and with only the original data files of the exercise in its working folder.

#### Scenario: Variable was removed from the code
- **WHEN** a student runs code that defines `age`, replaces it with only `print(age)`, and runs again
- **THEN** the second run reports that `age` is not defined

#### Scenario: Data file was changed by an earlier run
- **WHEN** a student runs code that overwrites `sales.csv`, removes that code, and runs again
- **THEN** the second run reads the original contents of `sales.csv`

#### Scenario: File belongs to another exercise
- **WHEN** a student opens a file in one exercise that only another exercise on the page includes
- **THEN** the run reports that the file does not exist

### Requirement: Errors are explained for beginners
When code fails, the system SHALL show Python's error message and the line in the student's code. For syntax, indentation, name, type, value, index, division-by-zero, missing key, missing file, unknown attribute, and unknown module errors it SHALL add a plain explanation in the page language.

#### Scenario: Misspelled variable
- **WHEN** line 2 of the student's code uses a variable that does not exist
- **THEN** Python's error message and line 2 are shown
- **AND** a plain explanation suggests checking the spelling and whether the variable was created first

#### Scenario: Output before an error
- **WHEN** code prints text and then fails
- **THEN** both the printed text and the error are shown

#### Scenario: Misspelled column name
- **WHEN** code asks a dictionary for a key that it does not have
- **THEN** Python's error message and the line are shown
- **AND** a plain explanation suggests checking the spelling of the key, including capital letters and spaces

#### Scenario: Misspelled file name
- **WHEN** code opens a file that the exercise does not include
- **THEN** a plain explanation suggests comparing the name with the files shown in the exercise

### Requirement: Keyboard input is explained as unsupported
When code asks for keyboard input, the system SHALL end the run and explain that exercises use variables instead of `input()`.

#### Scenario: Student uses input
- **WHEN** a student runs code that calls `input()`
- **THEN** the run ends with an explanation instead of waiting

#### Scenario: Function asks for input during a check
- **WHEN** a check calls a student's function that uses `input()`
- **THEN** the check is shown as not passed, with the same explanation
- **AND** Python keeps working for the next run

### Requirement: Checks accept different correct solutions
Checks SHALL judge results rather than exact code, except where an exercise explicitly asks for a specific technique. Exercises about decisions, loops, functions, or data files SHALL be checked with more than one set of values.

#### Scenario: Different but correct approach
- **WHEN** a student solves an exercise correctly with code that differs from the sample solution
- **THEN** all checks pass

#### Scenario: Answer is hard-coded
- **WHEN** a student prints the expected text without making the decision the exercise asks for
- **THEN** at least one check fails

#### Scenario: Answer is copied from the data file
- **WHEN** a student prints totals read from the page instead of calculating them from the file
- **THEN** at least one check fails
