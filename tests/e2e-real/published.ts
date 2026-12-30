import { readFileSync, readdirSync } from "node:fs";

type ModuleFile = { order: number; lessons: { id: string }[]; gradedLab: { id: string } };

/** The published modules, in teaching order. One without a translation is shown in English at its Spanish address. */
export function publishedModules() {
  return readdirSync("src/content/modules")
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({
      id: file.slice(0, -".json".length),
      ...(JSON.parse(readFileSync(`src/content/modules/${file}`, "utf8")) as ModuleFile),
    }))
    .sort((a, b) => a.order - b.order);
}
