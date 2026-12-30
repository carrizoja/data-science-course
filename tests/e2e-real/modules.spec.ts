import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

type Quiz = { questions: { options: { id: string }[]; answer: string }[] };
type ModuleFile = { lessons: { id: string }[]; gradedLab: { id: string } };
type LabFile = { title: { en: string; es: string } };

const readJson = <T>(path: string) => JSON.parse(readFileSync(`src/content/${path}`, "utf8")) as T;

/** The published modules, in teaching order. */
const modules = ["python-basics", "python-for-data"].map((id) => {
  const { lessons, gradedLab } = readJson<ModuleFile>(`modules/${id}.json`);
  return {
    id,
    lessons: lessons.map((lesson) => lesson.id),
    labTitle: readJson<LabFile>(`labs/${gradedLab.id}/lab.json`).title,
    labSolution: readFileSync(`src/content/labs/${gradedLab.id}/solution.py`, "utf8").trimEnd(),
    questions: readJson<Quiz>(`quizzes/${id}.json`).questions,
  };
});

const text = {
  en: {
    start: "Start the first lesson",
    markCompleted: "Mark as completed",
    lessonCompleted: "You completed this lesson.",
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
  test(`a student completes every module in ${locale === "en" ? "English" : "Spanish"}`, async ({ page }) => {
    test.setTimeout(180_000);
    const t = text[locale];
    const prefix = locale === "es" ? "/es" : "";

    await page.goto(`${prefix}/`);
    await page.getByRole("link", { name: t.start }).click();

    for (const [position, { id, lessons, labTitle, labSolution, questions }] of modules.entries()) {
      const base = `${prefix}/learn/${id}`;
      // From the second module on, the student arrives with the next link on the previous quiz.
      if (position > 0) await page.locator('a[rel="next"]').click();

      for (const [index, lesson] of lessons.entries()) {
        await expect(page).toHaveURL(`${base}/${lesson}/`);
        await page.getByRole("button", { name: t.markCompleted, exact: true }).click();
        await expect(page.getByText(t.lessonCompleted)).toBeVisible();
        await page.locator('a[rel="next"]').click();
        await expect(page).toHaveURL(index < lessons.length - 1 ? `${base}/${lessons[index + 1]}/` : `${base}/lab/`);
      }

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(labTitle[locale]);
      await setCode(page, labSolution);
      await page.getByRole("button", { name: t.check, exact: true }).click();
      await expect(page.getByText(t.allChecksPassed)).toBeVisible({ timeout: 30_000 });
      await expect(page.getByText(t.exercisePassed)).toBeVisible();

      await page.locator('a[rel="next"]').click();
      await expect(page).toHaveURL(`${base}/quiz/`);
      for (const [index, question] of questions.entries()) {
        const answerIndex = question.options.findIndex((option) => option.id === question.answer);
        await expect(page.getByText(t.question(index + 1, questions.length))).toBeVisible();
        await page.getByRole("radio").nth(answerIndex).check();
        await page.getByRole("button", { name: t.submit, exact: true }).click();
        const action = index === questions.length - 1 ? t.seeResults : t.next;
        await page.getByRole("button", { name: action, exact: true }).click();
      }
      await expect(page.getByText(t.passed)).toBeVisible();
    }

    await page.goto(`${prefix}/course/`);
    await expect(page.locator("[data-module]")).toHaveCount(modules.length);
    for (const { id, lessons } of modules) {
      const module = page.locator(`[data-module="${id}"]`);
      await expect(module).toContainText(t.moduleCompleted);
      const items = module.locator("li");
      await expect(items).toHaveCount(lessons.length + 2);
      for (const item of await items.all()) {
        await expect(item).toContainText(t.completed);
      }
    }
  });
}
