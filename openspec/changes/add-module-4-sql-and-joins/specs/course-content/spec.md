# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Outline has four modules
- **WHEN** a student opens the course outline after Module 4 is published
- **THEN** Module 4 appears after Module 3 with its six lessons, graded lab, and quiz in teaching order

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

#### Scenario: Student finishes Module 3
- **WHEN** a student follows the next link on the Module 3 quiz page
- **THEN** the first lesson of Module 4 opens
