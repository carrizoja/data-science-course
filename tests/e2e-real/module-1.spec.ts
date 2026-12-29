import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

type QuizQuestion = { options: { id: string }[]; answer: string };

const quiz = JSON.parse(readFileSync("src/content/quizzes/python-basics.json", "utf8")) as {
  questions: QuizQuestion[];
};
const labSolution = readFileSync("src/content/labs/python-basics-lab/solution.py", "utf8").trimEnd();

const lessons = ["first-program", "variables-and-types", "making-decisions", "lists", "loops"] as const;

const text = {
  en: {
    start: "Start the first lesson",
    markCompleted: "Mark as completed",
    lessonCompleted: "You completed this lesson.",
    labTitle: "Analyze a list of scores",
    check: "Check",
    allChecksPassed: "All checks passed.",
    exercisePassed: "Exercise passed",
    question: (current: number, total: number) => `Question ${current} of ${total}`,
    submit: "Submit answer",
    next: "Next question",
    seeResults: "See results",
    passed: "You passed the quiz.",
    moduleCompleted: "Module completed",
    completed: "Completed",
  },
  es: {
    start: "Empezar la primera lección",
    markCompleted: "Marcar como completada",
    lessonCompleted: "Completaste esta lección.",
    labTitle: "Analizar una lista de puntuaciones",
    check: "Comprobar",
    allChecksPassed: "Todas las comprobaciones están bien.",
    exercisePassed: "Ejercicio superado",
    question: (current: number, total: number) => `Pregunta ${current} de ${total}`,
    submit: "Enviar respuesta",
    next: "Siguiente pregunta",
    seeResults: "Ver resultados",
    passed: "Aprobaste el cuestionario.",
    moduleCompleted: "Módulo completado",
    completed: "Completado",
  },
} as const;

async function setCode(page: Page, code: string) {
  const editor = page.getByRole("textbox", { name: /^(Code editor|Editor de código)/ });
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}

for (const locale of ["en", "es"] as const) {
  test(`a student completes all of Module 1 in ${locale === "en" ? "English" : "Spanish"}`, async ({ page }) => {
    test.setTimeout(120_000);
    const t = text[locale];
    const prefix = locale === "es" ? "/es" : "";
    const base = `${prefix}/learn/python-basics`;

    await page.goto(`${prefix}/`);
    await page.getByRole("link", { name: t.start }).click();
    await expect(page).toHaveURL(`${base}/${lessons[0]}/`);

    for (let index = 0; index < lessons.length; index++) {
      await expect(page).toHaveURL(`${base}/${lessons[index]}/`);
      await page.getByRole("button", { name: t.markCompleted, exact: true }).click();
      await expect(page.getByText(t.lessonCompleted)).toBeVisible();
      await page.locator('a[rel="next"]').click();
      const nextPath = index < lessons.length - 1 ? `${base}/${lessons[index + 1]}/` : `${base}/lab/`;
      await expect(page).toHaveURL(nextPath);
    }

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(t.labTitle);
    await setCode(page, labSolution);
    await page.getByRole("button", { name: t.check, exact: true }).click();
    await expect(page.getByText(t.allChecksPassed)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(t.exercisePassed)).toBeVisible();

    await page.locator('a[rel="next"]').click();
    await expect(page).toHaveURL(`${base}/quiz/`);
    const total = quiz.questions.length;
    for (let index = 0; index < total; index++) {
      const question = quiz.questions[index]!;
      const answerIndex = question.options.findIndex((option) => option.id === question.answer);
      await expect(page.getByText(t.question(index + 1, total))).toBeVisible();
      await page.getByRole("radio").nth(answerIndex).check();
      await page.getByRole("button", { name: t.submit, exact: true }).click();
      const action = index === total - 1 ? t.seeResults : t.next;
      await page.getByRole("button", { name: action, exact: true }).click();
    }
    await expect(page.getByText(t.passed)).toBeVisible();

    await page.goto(`${prefix}/course/`);
    const module = page.locator('[data-module="python-basics"]');
    await expect(module).toContainText(t.moduleCompleted);
    const items = module.locator("li");
    await expect(items).toHaveCount(7);
    for (const item of await items.all()) {
      await expect(item).toContainText(t.completed);
    }
  });
}
