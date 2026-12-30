/** Python packages that an exercise can use. `scripts/copy-pyodide.mjs` prepares their files. */
export const packageNames = ["numpy", "pandas"] as const;

export type PackageName = (typeof packageNames)[number];

/** Packages that are ready once the given ones are loaded. pandas needs NumPy and brings it along. */
export function withDependencies(packages: readonly PackageName[]): PackageName[] {
  return packages.includes("pandas") ? [...packageNames] : [...packages];
}
