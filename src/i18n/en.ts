export const en = {
  languageName: "English",
  skipToContent: "Skip to content",
  mainNavigation: "Main",
  courseOutline: "Course outline",

  homeTitle: "Learn data science, starting with your first line of code",
  homeIntro:
    "This course is for people who have never programmed. You write and run Python in your browser, so there is nothing to install and no account to create.",
  startCourse: "Start the first lesson",
  sampleCaption: "This is Python. It finds the highest temperature in a list.",
  sampleOutput: "Output",
  learnTitle: "What you will learn",
  learnNow: "You begin with the basics of Python: storing values, making decisions, and repeating steps.",
  learnLater:
    "The course is published one module at a time. Later modules cover working with data, statistics, and machine learning.",
  noModules: "The first module is being written. Come back soon.",

  outlineIntro: "Each bar shows how long a part takes. You can open them in any order.",
  minutes: (count: number) => (count === 1 ? "1 minute" : `${count} minutes`),
  gradedLab: "Graded lab",
  quiz: "Quiz",

  goalsTitle: "In this lesson you will",
  practice: "Practice",
  starterCode: "Starter code",
  exerciseNeedsScript: "Turn on JavaScript in your browser to run and check this exercise.",
  quizNeedsScript: "Turn on JavaScript in your browser to take this quiz.",
  notReady: "This part is not ready yet.",
  adjacentNavigation: "Previous and next",
  previous: "Previous",
  next: "Next",
  notTranslated: "This module is not available in Spanish yet, so it is shown in English.",

  notFoundTitle: "This page does not exist",
  notFoundText: "The address may be wrong, or the page may have moved.",
  goToOutline: "Go to the course outline",
};

export type Dictionary = typeof en;
