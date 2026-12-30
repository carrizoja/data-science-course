# quizzes Specification

## Purpose

Lets students test their understanding at the end of a module, learn from each answer, and try again as often as they like.

## Requirements

### Requirement: Each module has a quiz
Each published module SHALL have a quiz of at least 8 single-answer questions covering every lesson in the module.

#### Scenario: Student opens the Module 1 quiz
- **WHEN** a student opens the Module 1 quiz
- **THEN** at least 8 questions are available, with at least one about each lesson

### Requirement: Answers get immediate feedback
After the student submits an answer, the system SHALL show whether it was correct, identify the correct answer, and explain why. A submitted answer SHALL NOT be changeable within the same attempt.

#### Scenario: Wrong answer
- **WHEN** a student submits a wrong answer
- **THEN** the answer is marked as wrong, the correct answer is shown, and an explanation appears

#### Scenario: Correct answer
- **WHEN** a student submits the correct answer
- **THEN** the answer is marked as correct and an explanation appears

#### Scenario: Nothing selected
- **WHEN** a student submits without selecting an answer
- **THEN** a message asks them to choose one and the question stays open

### Requirement: Results show the score and what to review
After the last question, the system SHALL show the number of correct answers and whether the quiz was passed, and SHALL link to the lesson for each question answered wrong. The passing score is 70 percent.

#### Scenario: Student passes
- **WHEN** a student answers at least 70 percent of the questions correctly
- **THEN** the results show the score and that the quiz was passed

#### Scenario: Student does not pass
- **WHEN** a student answers fewer than 70 percent correctly
- **THEN** the results show the score, links to the lessons to review, and a way to try again

### Requirement: Quizzes can be retaken
Students SHALL be able to retake a quiz any number of times. The best score SHALL be kept.

#### Scenario: Later attempt scores lower
- **WHEN** a student who scored 90 percent retakes the quiz and scores 60 percent
- **THEN** the saved score remains 90 percent and the quiz stays passed

### Requirement: Unfinished attempts are not scored
Leaving a quiz before the last question SHALL discard that attempt without changing the saved score.

#### Scenario: Student leaves midway
- **WHEN** a student leaves after answering some of the questions and returns later
- **THEN** the quiz starts from the first question
- **AND** any earlier best score is unchanged
