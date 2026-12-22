import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { contentRoot } from "./course/content-root";
import { labSchema, lessonSchema, moduleSchema, quizSchema } from "./course/schema";

const base = (folder: string) => `./${contentRoot}/${folder}`;

export const collections = {
  modules: defineCollection({
    loader: glob({ base: base("modules"), pattern: "*.json" }),
    schema: moduleSchema,
  }),
  lessons: defineCollection({
    loader: glob({ base: base("lessons"), pattern: "{en,es}/*/*.mdx" }),
    schema: lessonSchema,
  }),
  labs: defineCollection({
    loader: glob({
      base: base("labs"),
      pattern: "*/lab.json",
      generateId: ({ entry }) => entry.split("/")[0]!,
    }),
    schema: labSchema,
  }),
  quizzes: defineCollection({
    loader: glob({ base: base("quizzes"), pattern: "*.json" }),
    schema: quizSchema,
  }),
};
