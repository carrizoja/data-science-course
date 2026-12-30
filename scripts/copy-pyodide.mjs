// Copies the Python runtime from the pinned `pyodide` package to `public/pyodide/<version>/`,
// and downloads the Python packages that exercises use to the same folder, so the site serves
// everything itself. Runs before `npm run dev`, `npm run build`, and `npm test`.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const source = dirname(fileURLToPath(import.meta.resolve("pyodide/package.json")));
const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

/** Packages that exercises can use, as in `src/python/packages.ts`. The packages they need are added. */
const packages = ["numpy", "pandas"];

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const sizeOf = (path) => stat(path).then((info) => info.size, () => -1);

/**
 * @param {string} folder Folder that receives one subfolder per version.
 * @returns {Promise<string>} The subfolder of the current version.
 */
export async function copyPyodide(folder) {
  const { version } = await readJson(join(source, "package.json"));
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
  return target;
}

/**
 * Downloads package files that are missing or damaged. Pyodide's list gives the hash of each file,
 * so a file with other contents is never used.
 *
 * @param {string} folder
 * @param {string[]} names
 * @param {{ packages: Record<string, { file_name: string, sha256: string, depends: string[] }> }} lock
 * @param {(url: string) => Promise<Response>} download
 */
export async function downloadPackages(folder, names, lock, download = fetch) {
  const { version } = await readJson(join(source, "package.json"));
  const needed = new Set();
  const add = (name) => {
    if (needed.has(name)) return;
    if (!lock.packages[name]) throw new Error(`Pyodide ${version} has no package ${name}`);
    needed.add(name);
    lock.packages[name].depends.forEach(add);
  };
  names.forEach(add);

  await Promise.all(
    [...needed].map(async (name) => {
      const { file_name: file, sha256 } = lock.packages[name];
      const isCorrect = (bytes) => createHash("sha256").update(bytes).digest("hex") === sha256;
      const path = join(folder, file);
      const present = await readFile(path).catch(() => undefined);
      if (present && isCorrect(present)) return;

      const url = `https://cdn.jsdelivr.net/pyodide/v${version}/full/${file}`;
      const response = await download(url);
      if (!response.ok) throw new Error(`${url} could not be downloaded: status ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!isCorrect(bytes)) throw new Error(`${url} does not have the expected contents`);
      await writeFile(path, bytes);
    }),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = await copyPyodide(fileURLToPath(new URL("../public/pyodide", import.meta.url)));
  await downloadPackages(folder, packages, await readJson(join(source, "pyodide-lock.json")));
}
