# learner-progress Specification

## Purpose

Remembers what a student has completed on their own device, without an account, and lets them back up, move, or erase that record.

## Requirements

### Requirement: Progress is saved on the device
The system SHALL save completed lessons, passed exercises, best quiz scores, and edited exercise code on the student's device, and restore them on later visits.

#### Scenario: Student returns later
- **WHEN** a student completes a lesson, edits exercise code, closes the browser, and returns on the same device and browser
- **THEN** the lesson is still marked as completed and the edited code is restored

### Requirement: Progress stays private
The system SHALL NOT send progress or exercise code to any server.

#### Scenario: Student completes work
- **WHEN** a student completes lessons, exercises, and quizzes
- **THEN** no network request contains their progress or code

### Requirement: Students mark lessons as completed
Each lesson SHALL provide a control to mark it as completed and to undo that.

#### Scenario: Student completes a lesson
- **WHEN** a student marks a lesson as completed
- **THEN** the lesson appears as completed on the lesson page and in the course outline

#### Scenario: Student undoes completion
- **WHEN** a student undoes completion of a lesson
- **THEN** the lesson no longer appears as completed

### Requirement: Module completion has clear rules
A module SHALL be completed when all its lessons are marked as completed, its graded lab is passed, and its quiz is passed. Practice exercises inside lessons SHALL NOT be required.

#### Scenario: Everything required is done
- **WHEN** a student completes the last remaining requirement of a module
- **THEN** the outline shows the module as completed

#### Scenario: Graded lab is missing
- **WHEN** a student has completed all lessons and passed the quiz but not the graded lab
- **THEN** the module is not shown as completed
- **AND** the outline shows that the graded lab remains

### Requirement: Students can continue where they left off
The home page and course outline SHALL offer students with saved progress a link to the first unfinished required item.

#### Scenario: Returning student
- **WHEN** a student who has completed the first two lessons opens the home page
- **THEN** a continue link opens the third lesson

### Requirement: Progress is shared between languages
Progress SHALL apply to the same item in both languages.

#### Scenario: Student changes language
- **WHEN** a student completes a lesson in English and opens the Spanish outline
- **THEN** the same lesson appears as completed

### Requirement: Students can export progress
The system SHALL let students download their progress, including exercise code, as a file.

#### Scenario: Student exports
- **WHEN** a student chooses to export progress
- **THEN** a file containing all their saved progress is downloaded

### Requirement: Students can import progress
The system SHALL let students replace their current progress with an exported file after confirmation. Files that are invalid or from an unsupported version SHALL be rejected without changing current progress.

#### Scenario: Student moves to another device
- **WHEN** a student imports a file exported on another device and confirms
- **THEN** the progress and exercise code from the file replace the current ones

#### Scenario: Invalid file
- **WHEN** a student selects a file that is not a valid progress export
- **THEN** an error explains the problem and current progress is unchanged

### Requirement: Students can erase progress
The system SHALL let students erase all saved progress and exercise code after confirmation.

#### Scenario: Student confirms erasing
- **WHEN** a student confirms erasing progress
- **THEN** all items appear as not started and exercises show their starter code

### Requirement: The course works when saving is unavailable
If progress cannot be saved or read, the system SHALL keep the course usable and tell the student that progress will not be kept.

#### Scenario: Browser blocks storage
- **WHEN** a student opens the course in a browser that blocks local storage
- **THEN** lessons, exercises, and quizzes still work
- **AND** a notice says progress will not be saved

#### Scenario: Saved data is damaged
- **WHEN** the saved progress cannot be read
- **THEN** the course starts with empty progress and a notice explains what happened
- **AND** the unreadable data is kept until the student erases or replaces it
