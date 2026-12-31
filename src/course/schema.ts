import { z } from "astro/zod";
import { locales } from "../i18n/locale";
import { packageNames } from "../python/packages";

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined with hyphens");
const minutes = z.number().int().positive();
const localized = z.strictObject({
  en: z.string().trim().min(1),
  es: z.string().trim().min(1).optional(),
});

function hasUniqueIds(items: { id: string }[]): boolean {
  return new Set(items.map((item) => item.id)).size === items.length;
}

/** These IDs would collide with the addresses of a module's lab and quiz pages. */
const reservedLessonIds = ["lab", "quiz"];

export const moduleSchema = z.strictObject({
  order: z.number().int().positive(),
  /** Languages in which the whole module is available. */
  locales: z.array(z.enum(locales)).refine((value) => value.includes("en"), "English is required"),
  title: localized,
  summary: localized,
  lessons: z
    .array(z.strictObject({ id: id.refine((value) => !reservedLessonIds.includes(value), "Reserved ID"), minutes }))
    .min(1)
    .refine(hasUniqueIds, "Lesson IDs must be unique"),
  gradedLab: z.strictObject({ id, minutes }),
  quiz: z.strictObject({ minutes }),
});

export const lessonSchema = z.strictObject({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  goals: z.array(z.string().trim().min(1)).min(1),
});

const labFields = z.strictObject({
  kind: z.enum(["practice", "graded"]),
  /** Language that the student writes. Without it, the exercise uses Python. */
  language: z.enum(["python", "sql"]).optional(),
  title: localized,
  instructions: localized,
  /** Python packages that the exercise uses. They are downloaded when a student first runs it. */
  packages: z.array(z.enum(packageNames)).min(1).optional(),
  /** Name of a database file that Python code can open. The lab's CSV files are its tables. */
  database: z.string().regex(/^[a-z0-9_]+\.db$/, "Use lowercase letters, numbers, or underscores, and end the name in .db").optional(),
  hints: z.array(localized).min(1),
  /** Text shown for each check, keyed by the ID the check returns. */
  messages: z
    .record(z.string(), localized)
    .refine((value) => Object.keys(value).length > 0, "At least one message is required"),
});

export const labSchema = labFields.refine(
  ({ language, packages, database }) => language !== "sql" || (!packages && !database),
  "An SQL lab cannot have packages or a database file. Its CSV files are always its tables.",
);

export const quizSchema = z.strictObject({
  questions: z
    .array(
      z
        .strictObject({
          id,
          lesson: id,
          prompt: localized,
          code: z.string().optional(),
          options: z
            .array(z.strictObject({ id, text: localized }))
            .min(2)
            .refine(hasUniqueIds, "Option IDs must be unique"),
          answer: id,
          explanation: localized,
        })
        .refine((question) => question.options.some((option) => option.id === question.answer), {
          message: "The answer must be one of the options",
          path: ["answer"],
        }),
    )
    .min(8)
    .refine(hasUniqueIds, "Question IDs must be unique"),
});

export type ModuleData = z.infer<typeof moduleSchema>;
export type LabData = z.infer<typeof labSchema>;
export type QuizData = z.infer<typeof quizSchema>;
