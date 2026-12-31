import type { ReactNode } from "react";

type Props = {
  title: string;
  /** Title of the exercise. A page can show several tables, and each area needs its own name. */
  context: string;
  columns: { name: string; type?: string }[];
  rows: (string | null)[][];
  children?: ReactNode;
};

/** A table of an exercise's database, or the result of a query. It scrolls inside its own area. */
export default function DataTable({ title, context, columns, rows, children }: Props) {
  return (
    <div className="mb-4">
      <p className="font-bold">{title}</p>
      <div
        className="relative mt-2 max-h-80 overflow-auto border border-line"
        tabIndex={0}
        role="region"
        aria-label={`${title}: ${context}`}
      >
        <table lang="en" className="data-table">
          <thead>
            <tr>
              {columns.map(({ name, type }, index) => (
                // The columns of a query can have the same name.
                <th key={index} scope="col">
                  {name}
                  {type && <span className="font-normal text-ink-soft"> {type}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((value, column) => (
                  <td key={column}>{value ?? <span className="text-ink-soft italic">NULL</span>}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {children}
    </div>
  );
}
