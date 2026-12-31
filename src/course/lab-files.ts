import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Database } from "../python/runtime";
import type { LabData } from "./schema";
import { columnTypes, parseTables, type Table } from "./tables";

const maxFiles = 3;
/** Files are part of the page, so they must stay small. */
const maxBytes = 10_000;
const validName = /^[a-z0-9_-]+\.(csv|txt)$/;

/** Reads the data files of a lab, by name. Throws if one breaks the rules in the authoring guide. */
export async function readLabFiles(labFolder: string): Promise<Record<string, string>> {
  const folder = join(labFolder, "files");
  const names = await readdir(folder).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  if (names.length > maxFiles) throw new Error(`${folder} has ${names.length} files, but a lab can have at most ${maxFiles}`);

  const files: Record<string, string> = {};
  for (const name of names.toSorted()) {
    const path = join(folder, name);
    if (!validName.test(name)) {
      throw new Error(`${path}: use lowercase letters, numbers, hyphens, or underscores, and end the name in .csv or .txt`);
    }
    const bytes = await readFile(path);
    if (bytes.length > maxBytes) throw new Error(`${path} is larger than ${maxBytes.toLocaleString("en")} bytes`);
    try {
      files[name] = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      throw new Error(`${path} is not valid UTF-8 text`);
    }
  }
  return files;
}

export type LabDatabase = { tables: Table[]; database?: Database };

/** The tables of a lab with a database, made from its data files. Other labs have none. */
export function labDatabase(
  { language, database: file }: Pick<LabData, "language" | "database">,
  files: Record<string, string>,
): LabDatabase {
  if (language !== "sql" && !file) return { tables: [] };
  const tables = parseTables(files);
  return { tables, database: { file: file ?? null, columns: columnTypes(tables) } };
}

/** Ending of the lab's code files, such as `starter.py`. */
export function codeExtension({ language }: Pick<LabData, "language">): "py" | "sql" {
  return language === "sql" ? "sql" : "py";
}
