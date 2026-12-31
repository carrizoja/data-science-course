# localization Specification

## Purpose

Lets students take the course in English or Spanish, change language without losing their place, and understand when a translation is not available yet.

## Requirements

### Requirement: English is the default language
The system SHALL serve English at the site root and Spanish under `/es/`. It SHALL NOT redirect visitors based on browser language or location.

#### Scenario: Visitor opens the site root
- **WHEN** a visitor whose browser prefers Spanish opens the site root
- **THEN** the English home page is shown
- **AND** a visible link offers the Spanish version

### Requirement: Course and interface text are translated
All content of Modules 1, 2, and 3 and all interface text SHALL be available in English and Spanish. This includes exercise instructions, hints, check results, quiz text, status messages, and accessible labels.

#### Scenario: Student takes Module 1 in Spanish
- **WHEN** a student completes any Module 1 lesson, lab, or quiz in Spanish
- **THEN** all course and interface text is in Spanish
- **AND** only Python code, data files, Python's own output, and technical names remain in English

#### Scenario: Student takes Module 2 in Spanish
- **WHEN** a student completes any Module 2 lesson, lab, or quiz in Spanish
- **THEN** all course and interface text is in Spanish
- **AND** the lesson explains any English column names and values that its data files use

#### Scenario: Student takes Module 3 in Spanish
- **WHEN** a student completes any Module 3 lesson, lab, or quiz in Spanish
- **THEN** all course and interface text is in Spanish, including notices and explanations of NumPy and pandas errors
- **AND** the lesson explains any English column names and values that its data files use

### Requirement: Language switch keeps the student's place
Every page SHALL provide a language switch that opens the same page in the other language.

#### Scenario: Student switches during a lesson
- **WHEN** a student on the English Loops lesson switches to Spanish
- **THEN** the Spanish Loops lesson opens

#### Scenario: Student switches with edited code
- **WHEN** a student edits exercise code and then switches language
- **THEN** the same exercise shows the edited code in the other language

### Requirement: Exercises are equivalent in both languages
Starter code, data, checks, and correct quiz answers SHALL be the same in both languages.

#### Scenario: Same solution in either language
- **WHEN** a student submits the same code to an exercise in English and in Spanish
- **THEN** the same checks pass and fail in both languages

### Requirement: Missing translations fall back to English
When a published module is not yet available in Spanish, its Spanish addresses SHALL show the English content inside the Spanish interface, with a notice that the translation is not available yet.

#### Scenario: Module has no Spanish version
- **WHEN** a student opens a Spanish address in a module published only in English
- **THEN** the English content is shown with a notice in Spanish
- **AND** the English content is marked as English for assistive technology

### Requirement: Pages declare their language
Each page SHALL declare its language and identify its equivalent page in the other language for browsers, assistive technology, and search engines.

#### Scenario: Search engine reads a Spanish lesson
- **WHEN** a Spanish lesson page is requested
- **THEN** the page declares Spanish as its language
- **AND** it references both the English and Spanish addresses
