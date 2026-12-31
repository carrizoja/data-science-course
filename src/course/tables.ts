/** Types that SQLite gives to the columns of an exercise's tables. */
export type ColumnType = "INTEGER" | "REAL" | "TEXT";

/** A table of an exercise's database. Values are text, as the page shows them, or `null` when missing. */
export type Table = {
  name: string;
  columns: { name: string; type: ColumnType }[];
  rows: (string | null)[][];
};

const validName = /^[a-z][a-z0-9_]*$/;
/** Words that SQLite does not accept as names without quotes. */
const keywords = new Set(
  `add all alter and as autoincrement between case check collate commit constraint create default deferrable delete
  distinct drop else escape except exists foreign from group having in index insert intersect into is isnull join limit
  not nothing notnull null on or order primary references returning select set table then to transaction union unique
  update using values when where`.split(/\s+/),
);

function checkName(name: string, file: string) {
  if (keywords.has(name)) throw new Error(`${file}: the name "${name}" is an SQL keyword`);
  if (!validName.test(name)) {
    throw new Error(`${file}: the name "${name}" must use only lowercase letters, numbers, and underscores`);
  }
}

function columnType(values: string[]): ColumnType {
  const present = values.filter((value) => value !== "");
  if (present.length === 0) return "TEXT";
  // Codes such as 007 would lose their zeros as numbers.
  if (present.every((value) => /^-?(0|[1-9]\d*)$/.test(value))) return "INTEGER";
  return present.every((value) => /^-?(0|[1-9]\d*)(\.\d+)?$/.test(value)) ? "REAL" : "TEXT";
}

/** Reads CSV files as tables. Throws if one breaks the rules in the authoring guide. */
export function parseTables(files: Record<string, string>): Table[] {
  if (Object.keys(files).length === 0) throw new Error("A lab with a database needs at least one CSV file");
  return Object.entries(files).map(([file, text]) => {
    if (!file.endsWith(".csv")) throw new Error(`${file}: the tables of a database must be CSV files`);
    if (text.includes('"')) throw new Error(`${file}: values in tables cannot contain quotes`);
    const name = file.slice(0, -".csv".length);
    checkName(name, file);

    const [header = [], ...lines] = text.trimEnd().split(/\r?\n/).map((line) => line.split(","));
    header.forEach((column) => checkName(column, file));
    if (new Set(header).size < header.length) throw new Error(`${file} has a repeated column`);
    if (lines.length === 0) throw new Error(`${file} has no rows`);
    lines.forEach((line, index) => {
      if (line.length !== header.length) {
        throw new Error(`${file}, line ${index + 2}: expected ${header.length} values, but found ${line.length}`);
      }
    });

    const columns = header.map((column, index) => ({ name: column, type: columnType(lines.map((line) => line[index]!)) }));
    const show = (value: string, type: ColumnType) => {
      if (value === "") return null;
      return type === "REAL" && !value.includes(".") ? `${value}.0` : value;
    };
    return { name, columns, rows: lines.map((line) => line.map((value, index) => show(value, columns[index]!.type))) };
  });
}

/** The column types of each table, which the runner needs to create the database. */
export function columnTypes(tables: Table[]): Record<string, ColumnType[]> {
  return Object.fromEntries(tables.map(({ name, columns }) => [name, columns.map(({ type }) => type)]));
}
