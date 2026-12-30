# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
