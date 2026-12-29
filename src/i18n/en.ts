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

  continueCourse: "Continue",
  courseCompleted: "You have completed everything published so far.",
  completed: "Completed",
  moduleCompleted: "Module completed",
  partsCompleted: (done: number, total: number) => `${done} of ${total} parts completed`,
  stillToDo: "Still to do",
  markCompleted: "Mark as completed",
  markNotCompleted: "Mark as not completed",
  lessonCompleted: "You completed this lesson.",

  progressTitle: "Your progress",
  progressText:
    "Your progress and code are saved only in this browser, on this device. Export them to keep a copy or to move to another device.",
  exportProgress: "Export progress",
  importProgress: "Import progress",
  eraseProgress: "Erase progress",
  cancel: "Cancel",
  importTitle: "Replace your progress?",
  importText: "The progress and code in the file will replace everything saved on this device.",
  importConfirm: "Replace",
  imported: "Your progress was imported.",
  importInvalid: "This file is not a valid progress export. Your progress has not changed.",
  importUnsupported: "This file comes from a different version of the course. Your progress has not changed.",
  eraseTitle: "Erase your progress?",
  eraseText: "This deletes your completed parts, results, and code from this device. You cannot undo it.",
  eraseConfirm: "Erase",
  erased: "Your progress was erased.",
  notSavedTitle: "Your progress will not be saved.",
  notSavedText: "This browser is blocking storage or has no space left. You can still use the whole course.",
  damagedTitle: "Your saved progress could not be read.",
  damagedText:
    "The course started again with empty progress. The unreadable data stays on this device until you erase or import progress.",
  manageProgress: "Manage your progress",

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
