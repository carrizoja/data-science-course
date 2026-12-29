// Copies the Python runtime from the pinned `pyodide` package to `public/pyodide/<version>/`,
// so the site serves it itself. Runs before `npm run dev` and `npm run build`.
import { copyFile, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const source = dirname(fileURLToPath(import.meta.resolve("pyodide/package.json")));
const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

const sizeOf = (path) => stat(path).then((info) => info.size, () => -1);

/** @param {string} folder Folder that receives one subfolder per version. */
export async function copyPyodide(folder) {
  const { version } = JSON.parse(await readFile(join(source, "package.json"), "utf8"));
  const target = join(folder, version);
  await mkdir(target, { recursive: true });
  for (const entry of await readdir(folder)) {
    if (entry !== version) await rm(join(folder, entry), { recursive: true });
  }
  for (const file of files) {
    const [from, to] = [join(source, file), join(target, file)];
    // Files of one version never change, so the size is enough to find incomplete copies.
    if ((await sizeOf(from)) !== (await sizeOf(to))) await copyFile(from, to);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await copyPyodide(fileURLToPath(new URL("../public/pyodide", import.meta.url)));
}
