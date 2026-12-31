# course-content Specification

## Purpose

Defines how the course is organized into modules and lessons, and how students find, read, and move through that content.

## Requirements

### Requirement: Home page introduces the course
The home page SHALL state who the course is for, what students will learn, and that no installation or account is needed. It SHALL provide a direct link to the first lesson.

#### Scenario: New visitor starts the course
- **WHEN** a visitor with no saved progress opens the home page and follows the main start link
- **THEN** the first lesson of Module 1 opens

### Requirement: Course outline lists published content
The course outline SHALL list every published module in order, with its lessons, graded lab, and quiz. It SHALL NOT link to content that is not published.

#### Scenario: Student opens the outline
- **WHEN** a student opens the course outline
- **THEN** Module 1 appears with its five lessons, graded lab, and quiz in teaching order
- **AND** each item links to its page

#### Scenario: Outline has two modules
- **WHEN** a student opens the course outline after Module 2 is published
- **THEN** Module 2 appears after Module 1 with its six lessons, graded lab, and quiz in teaching order

#### Scenario: Outline has three modules
- **WHEN** a student opens the course outline after Module 3 is published
- **THEN** Module 3 appears after Module 2 with its six lessons, graded lab, and quiz in teaching order

### Requirement: Lessons are open in any order
The system SHALL let students open any published lesson, lab, or quiz without completing earlier items.

#### Scenario: Student skips ahead
- **WHEN** a student with no saved progress opens the Loops lesson directly
- **THEN** the full lesson is displayed

### Requirement: Lesson pages state goals and include practice
Each lesson page SHALL show its title, learning goals, and estimated duration, and SHALL include at least one runnable practice exercise.

#### Scenario: Student opens a lesson
- **WHEN** a student opens any Module 1 lesson
- **THEN** the title, learning goals, and estimated duration are shown before the lesson body
- **AND** the page contains at least one practice exercise

### Requirement: Students can move between adjacent items
Each lesson, graded lab, and quiz page SHALL link to the previous and next items in teaching order, where they exist.

#### Scenario: Student moves forward
- **WHEN** a student follows the next link on the Lists lesson
- **THEN** the Loops lesson opens

#### Scenario: Student is on the first item
- **WHEN** a student views the first lesson of the course
- **THEN** no previous link is shown

#### Scenario: Student finishes a module
- **WHEN** a student follows the next link on the Module 1 quiz page
- **THEN** the first lesson of Module 2 opens

#### Scenario: Student finishes Module 2
- **WHEN** a student follows the next link on the Module 2 quiz page
- **THEN** the first lesson of Module 3 opens

### Requirement: Lesson text works without scripts
Lesson text, code examples, and navigation SHALL be readable and usable when JavaScript is unavailable. Interactive areas SHALL explain that they need JavaScript.

#### Scenario: JavaScript is disabled
- **WHEN** a student opens a lesson with JavaScript disabled
- **THEN** the lesson text and navigation links are available
- **AND** each exercise area shows a message that JavaScript is required

### Requirement: Pages are accessible
All pages SHALL meet WCAG 2.2 level AA, and every feature SHALL be usable with a keyboard alone.

#### Scenario: Keyboard-only student completes an exercise
- **WHEN** a student using only a keyboard edits code, runs it, and checks it
- **THEN** every step can be completed
- **AND** focus can move into and out of the code editor

### Requirement: Pages adapt to small screens
All pages SHALL be usable at a viewport width of 320 CSS pixels without horizontal page scrolling. Wide code and output SHALL scroll within their own area.

#### Scenario: Student reads on a phone
- **WHEN** a student opens a lesson at a width of 320 CSS pixels
- **THEN** the page does not scroll horizontally
- **AND** long code lines scroll inside the code area

### Requirement: Unknown addresses show a helpful page
The system SHALL show a not-found page with a link to the course outline when an address does not match a page.

#### Scenario: Student follows a broken link
- **WHEN** a student opens an address that does not exist
- **THEN** a not-found page is shown with a link to the course outline
