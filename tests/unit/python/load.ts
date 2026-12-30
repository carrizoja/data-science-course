import { loadPyodide, version } from "pyodide";
import type { PackageName } from "../../../src/python/packages";
import { createRunner, type PythonRunner } from "../../../src/python/runtime";

/** Python for tests, with the package files that `npm test` prepares. */
export async function loadPython(packages: PackageName[] = []): Promise<PythonRunner> {
  const python = createRunner(await loadPyodide({ packageCacheDir: `public/pyodide/${version}` }));
  await python.load(packages);
  return python;
}
