# Spec Delta

## ADDED Requirements

### Requirement: Exercises can be written in SQL
An exercise SHALL be able to use SQL instead of Python. The student SHALL write plain SQL, without any Python around it, and running it SHALL query the exercise's tables on the student's device. Hints, checks, the sample solution, stop, reset, and saved code SHALL work as in Python exercises.

#### Scenario: Student runs a query
- **WHEN** a student enters `SELECT name FROM customers` and runs it
- **THEN** the result shows the names in the `customers` table

#### Scenario: Student has not written a query
- **WHEN** a student runs an exercise that contains only a comment or nothing
- **THEN** a message asks the student to write a query first

#### Scenario: No data packages are needed
- **WHEN** a student runs an SQL exercise
- **THEN** no data package is downloaded

#### Scenario: Student stops a slow query
- **WHEN** a student stops a query that has not finished
- **THEN** execution ends and a message confirms it was stopped
- **AND** the student can run a query again

#### Scenario: Student returns later
- **WHEN** a student changes a query, leaves the page, and opens it again
- **THEN** the editor contains the changed query

### Requirement: Exercise tables are shown
An exercise with a database SHALL show the name of each table and its columns, column types, and rows without running any code. Missing values SHALL be shown as `NULL`.

#### Scenario: Student looks at the tables
- **WHEN** a student opens an exercise whose database has the tables `customers` and `orders`
- **THEN** both tables are shown with their names, column names, column types, and rows
- **AND** each can be reached and scrolled with the keyboard

#### Scenario: Value is missing
- **WHEN** a row has no value for a column
- **THEN** the table shows `NULL` in that place, not an empty space

### Requirement: Query results are shown as a table
The result of a query SHALL be shown as a table with column names and the number of rows. Missing values SHALL be shown as `NULL`. At most 100 rows SHALL be shown, and the system SHALL say when there are more.

#### Scenario: Query returns rows
- **WHEN** a query returns three rows
- **THEN** the result shows the column names and three rows
- **AND** the number of rows is announced to assistive technology without moving focus

#### Scenario: Query returns no rows
- **WHEN** a query runs correctly and no row matches
- **THEN** a message says that the query returned no rows

#### Scenario: Query returns too many rows
- **WHEN** a query returns more than 100 rows
- **THEN** the first 100 rows are shown with a message that there are more

### Requirement: Queries only read the data
An SQL exercise SHALL run one query at a time and SHALL NOT let it change the tables. Each run and check SHALL use the original tables of the exercise.

#### Scenario: Student tries to delete rows
- **WHEN** a student runs `DELETE FROM customers`
- **THEN** an explanation says that these exercises only read data
- **AND** the next query still finds every customer

#### Scenario: Student writes two queries
- **WHEN** a student runs two queries separated by a semicolon
- **THEN** an explanation says to run one query at a time

#### Scenario: Query ends with a semicolon
- **WHEN** a student runs one query that ends with a semicolon
- **THEN** the query runs normally

### Requirement: SQL errors are explained for beginners
When a query fails, the system SHALL show the database's error message, and the line when it can be determined. For an unknown table, an unknown column, an ambiguous column, a syntax error, an unfinished query, text without a closing quote, and a summary function in the wrong place, it SHALL add a plain explanation in the page language.

#### Scenario: Misspelled column
- **WHEN** a query uses the column `nme`, which no table has
- **THEN** the error message and the line that contains `nme` are shown
- **AND** a plain explanation suggests comparing the name with the columns shown in the exercise

#### Scenario: Text in double quotes
- **WHEN** a query compares a column with `"Lima"` in double quotes
- **THEN** the query fails instead of guessing what was meant
- **AND** the explanation says that text needs single quotes

#### Scenario: Same column name in two tables
- **WHEN** a query joins two tables and uses a column name that both have
- **THEN** a plain explanation says to write the table name before the column

#### Scenario: Misspelled keyword
- **WHEN** a query contains `SELECT name FORM customers`
- **THEN** a plain explanation says that the mistake is often just before the word in the message

#### Scenario: Line is not certain
- **WHEN** the word in the error message appears more than once in the query
- **THEN** the error is shown without a line number

### Requirement: Query checks accept different correct solutions
Checks of an SQL exercise SHALL judge the result of the query and SHALL run it with more than one set of rows. Row order SHALL matter only when the exercise asks for an order.

#### Scenario: Rows are in another order
- **WHEN** an exercise does not ask for an order and a student's correct query returns the rows in a different order from the sample solution
- **THEN** all checks pass

#### Scenario: Answer is copied from the tables
- **WHEN** a student writes a query that returns fixed values read from the page
- **THEN** at least one check fails

### Requirement: Python exercises can open a database
A Python exercise SHALL be able to include a database file that the student's code opens by name. Its tables SHALL be shown as in SQL exercises, and each run and check SHALL start with the original database.

#### Scenario: Student reads a query into a table
- **WHEN** a student's code opens the exercise's database, reads a query with pandas, and prints the table
- **THEN** the output shows the rows that the query returns

#### Scenario: Query inside Python fails
- **WHEN** the query in the student's Python code uses a column that does not exist
- **THEN** the explanation is the one for an unknown column in SQL

#### Scenario: Database was changed by an earlier run
- **WHEN** a student runs code that deletes rows from the database, removes that code, and runs again
- **THEN** the second run finds the original rows
