# browser-labs Specification

## Purpose

Lets students write, run, and check Python inside the course page without installing anything, with feedback suited to people who are new to programming.

## Requirements

### Requirement: Students can edit and run Python
Each exercise SHALL provide an editor containing starter code and a control to run it. Running SHALL execute the current code on the student's device and show its printed output in order.

#### Scenario: Student runs code
- **WHEN** a student enters `print("Hello")` and runs it
- **THEN** the output area shows `Hello`

#### Scenario: Code prints nothing
- **WHEN** a student runs code that finishes without printing
- **THEN** a message says the code finished with no output

### Requirement: Each run starts clean
Each run and check SHALL start with no variables or definitions from earlier runs or other exercises, with only the original data files of the exercise in its working folder, and with the default display settings of the data packages.

#### Scenario: Variable was removed from the code
- **WHEN** a student runs code that defines `age`, replaces it with only `print(age)`, and runs again
- **THEN** the second run reports that `age` is not defined

#### Scenario: Data file was changed by an earlier run
- **WHEN** a student runs code that overwrites `sales.csv`, removes that code, and runs again
- **THEN** the second run reads the original contents of `sales.csv`

#### Scenario: File belongs to another exercise
- **WHEN** a student opens a file in one exercise that only another exercise on the page includes
- **THEN** the run reports that the file does not exist

#### Scenario: Display settings were changed by an earlier run
- **WHEN** a student runs code that limits how many rows a table shows, removes that code, and runs again
- **THEN** the second run shows the table with the default settings

### Requirement: Python loads only when needed
The Python runtime SHALL NOT be downloaded until the student first runs or checks code. Data packages SHALL NOT be downloaded until the student runs or checks an exercise that uses them. Loading status SHALL be shown while either loads.

#### Scenario: Student only reads a lesson
- **WHEN** a student reads a lesson without running or checking code
- **THEN** the Python runtime is not downloaded

#### Scenario: First run
- **WHEN** a student runs code for the first time on a page
- **THEN** a loading message appears until Python is ready
- **AND** the code then runs without another action from the student

#### Scenario: Exercise does not use packages
- **WHEN** a student runs an exercise that uses no data packages
- **THEN** no data package is downloaded

#### Scenario: Python is ready but a package is not
- **WHEN** a student has already run code on a page and runs an exercise that needs a package for the first time
- **THEN** a message says that data tools are loading
- **AND** the code then runs without another action from the student

### Requirement: Loading failures can be retried
If the Python runtime or a data package fails to load, the system SHALL explain the problem, keep the student's code, and offer a retry.

#### Scenario: Connection drops while loading
- **WHEN** the runtime download fails
- **THEN** an error message and a retry control are shown
- **AND** the student's code is unchanged

#### Scenario: Package download fails
- **WHEN** the download of a data package fails or its file is damaged
- **THEN** an error message and a retry control are shown instead of a Python error
- **AND** the student's code is unchanged

### Requirement: The page stays responsive while code runs
Running code SHALL NOT block reading, scrolling, or using other controls. Only one exercise SHALL run at a time on a page.

#### Scenario: Endless loop is running
- **WHEN** a student runs `while True: pass`
- **THEN** the page still scrolls and responds to controls

#### Scenario: Another exercise is running
- **WHEN** one exercise is running
- **THEN** the run and check controls of other exercises on the page are unavailable until it finishes or is stopped

### Requirement: Students can stop running code
A stop control SHALL be available while code is running or being checked. After 10 seconds, the system SHALL suggest using it.

#### Scenario: Student stops an endless loop
- **WHEN** a student stops code that is in an endless loop
- **THEN** execution ends and a message confirms it was stopped
- **AND** the student can run code again

#### Scenario: Code runs for a long time
- **WHEN** code has been running for 10 seconds
- **THEN** a message explains that it may contain an endless loop and points to the stop control

### Requirement: Output size is limited
The system SHALL show at most 10,000 characters of output per run and SHALL say when output was cut.

#### Scenario: Endless printing
- **WHEN** a student runs a loop that prints without end
- **THEN** output stops growing at the limit with a message that it was cut
- **AND** the student can still stop the code

### Requirement: Errors are explained for beginners
When code fails, the system SHALL show Python's error message and the line in the student's code. For syntax, indentation, name, type, value, index, division-by-zero, missing key, missing file, unknown attribute, and unknown module errors, and for common mistakes with arrays and tables, it SHALL add a plain explanation in the page language.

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

#### Scenario: Misspelled column in a table
- **WHEN** code asks a table for a column that it does not have
- **THEN** a plain explanation suggests comparing the name with the table's columns
- **AND** it does not talk about dictionaries

#### Scenario: Conditions joined with the wrong word
- **WHEN** code joins two conditions about a column with `and`
- **THEN** a plain explanation says to use `&` and to put each condition in parentheses

#### Scenario: Conditions without parentheses
- **WHEN** code joins two conditions with `&` or `|` without parentheses around them and Python reports an error, whether the columns contain numbers or text
- **THEN** a plain explanation says to put each condition in parentheses

#### Scenario: Different lengths
- **WHEN** code adds a column whose number of values differs from the number of rows
- **THEN** a plain explanation says that both must have the same length

#### Scenario: Calculation on text
- **WHEN** code asks for the average of a column that contains text
- **THEN** a plain explanation says that the column contains text and suggests checking its type

### Requirement: Keyboard input is explained as unsupported
When code asks for keyboard input, the system SHALL end the run and explain that exercises use variables instead of `input()`.

#### Scenario: Student uses input
- **WHEN** a student runs code that calls `input()`
- **THEN** the run ends with an explanation instead of waiting

#### Scenario: Function asks for input during a check
- **WHEN** a check calls a student's function that uses `input()`
- **THEN** the check is shown as not passed, with the same explanation
- **AND** Python keeps working for the next run

### Requirement: Students can check their work
Each exercise SHALL provide a check control that runs the current code and reports each check as passed or not passed. An exercise SHALL be passed only when every check passes.

#### Scenario: All checks pass
- **WHEN** a student checks a correct solution
- **THEN** every check is shown as passed and the exercise is marked as passed

#### Scenario: Some checks fail
- **WHEN** a student checks a partly correct solution
- **THEN** each failed check says what was expected in plain language
- **AND** the exercise is not marked as passed

#### Scenario: Code fails during a check
- **WHEN** a student checks code that raises an error
- **THEN** the error is explained as it would be for a run
- **AND** the exercise is not marked as passed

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

### Requirement: Hints are revealed gradually
Each exercise SHALL offer hints one at a time, only when the student asks. The sample solution SHALL be available after the student has checked their code at least once.

#### Scenario: Student asks for a hint
- **WHEN** a student asks for a hint
- **THEN** only the next hint is revealed

#### Scenario: Student has not tried yet
- **WHEN** a student has never checked their code in an exercise
- **THEN** the sample solution is not offered

### Requirement: Students can reset an exercise
Each exercise SHALL provide a reset control that restores the starter code after confirmation. Reset SHALL NOT remove a pass already earned.

#### Scenario: Student resets changed code
- **WHEN** a student confirms a reset
- **THEN** the starter code replaces the current code
- **AND** an exercise passed earlier stays passed

#### Scenario: Student cancels a reset
- **WHEN** a student cancels the confirmation
- **THEN** the current code is unchanged

### Requirement: Results are announced
Run, stop, and check results SHALL be announced to assistive technology, and SHALL NOT rely on color alone.

#### Scenario: Screen reader user checks code
- **WHEN** a check finishes
- **THEN** a summary of passed and failed checks is announced without moving focus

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

### Requirement: Exercises can use data packages
An exercise SHALL be able to use NumPy and pandas without any installation by the student. The course site SHALL serve the packages itself, without contacting other sites.

#### Scenario: Student reads a data file as a table
- **WHEN** a student runs code that imports pandas, reads the exercise's CSV file, and prints the table
- **THEN** the output shows the rows of that file

#### Scenario: Packages come from the course site
- **WHEN** a student runs an exercise that uses pandas
- **THEN** every file that the page downloads comes from the course site

### Requirement: Ignored changes to a table are pointed out
When code tries to change a table in a way that has no effect on it, the system SHALL show a notice with the line and a plain explanation of how to make the change. The notice SHALL NOT stop the code or decide whether a check passes.

#### Scenario: Student changes a filtered copy
- **WHEN** line 3 of the student's code filters a table and sets a column of the result in the same step
- **THEN** the output is shown as usual, with a notice that points to line 3 and says that the table did not change

#### Scenario: Student changes the table correctly
- **WHEN** the student's code sets the same values directly in the table
- **THEN** no notice is shown
