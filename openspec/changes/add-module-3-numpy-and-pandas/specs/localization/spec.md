# Spec Delta

## MODIFIED Requirements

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
