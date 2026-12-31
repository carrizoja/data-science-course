import { useEffect, useId, useState, type ReactNode } from "react";
import { ui, type Dictionary, type Locale } from "../../i18n";
import { recordCheck, saveCode } from "../../progress/labs";
import { progressStore, useProgress } from "../../progress/use-progress";
import { python as sharedPython, type PythonClient } from "../../python/client";
import { explainError } from "../../python/explain";
import type { Table } from "../../course/tables";
import type { PackageName } from "../../python/packages";
import type { CheckReport, CheckResult, Database, DataFiles, PythonError } from "../../python/runtime";
import ConfirmDialog from "../progress/ConfirmDialog";
import CodeEditor from "./CodeEditor";
import DataTable from "./DataTable";
import { usePythonTask, type Action, type TaskResult } from "./usePythonTask";

/** Text is already in the language of the content. */
export type ExerciseData = {
  id: string;
  title: string;
  starter: string;
  solution: string;
  checks: string;
  /** Language that the student writes. */
  language: "python" | "sql";
  files: DataFiles;
  /** Tables of the database, which are made from the files. Empty without a database. */
  tables: Table[];
  database?: Database;
  packages: PackageName[];
  hints: string[];
  messages: Record<string, string>;
};

type Props = {
  /** Language of the page. */
  locale: Locale;
  /** Language of the exercise, which is English when it has no translation. */
  contentLocale: Locale;
  data: ExerciseData;
  python?: PythonClient;
};

export default function Exercise({ locale, contentLocale, data, python = sharedPython }: Props) {
  const isQuery = data.language === "sql";
  const text: Dictionary = isQuery ? { ...ui[locale], ...ui[locale].query } : ui[locale];
  const { progress, ready } = useProgress();
  const lab = progress.labs[data.id];
  const code = lab?.code ?? data.starter;
  const { phase, busy, output, result, start } = usePythonTask(python, data);
  const [hintCount, setHintCount] = useState(0);
  const [resetting, setResetting] = useState(false);
  const helpId = useId();
  // The editor needs a browser, so pages are built with plain starter code in its place.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const changeCode = (value: string) =>
    progressStore.update((latest) => saveCode(latest, data.id, value, data.starter));

  async function perform(action: Action) {
    const finished = await start(action, code);
    if (finished?.action !== "check" || finished.outcome.status !== "finished") return;
    const passed = isPassed(finished);
    progressStore.update((latest) => recordCheck(latest, data.id, passed, new Date().toISOString()));
  }

  const active = phase !== "idle";
  const blocked = !ready || busy;
  const outcome = result?.outcome;
  const finished = outcome?.status === "finished" ? outcome.result : undefined;
  const table = finished?.table;
  const reports = result ? checkReports(result) : [];

  return (
    <div lang={locale} className="mt-4">
      {data.database?.file && <p className="mb-2 font-bold">{text.databaseFile(data.database.file)}</p>}
      {data.tables.map(({ name, columns, rows }) => (
        <DataTable key={name} title={text.table(name)} context={data.title} columns={columns} rows={rows} />
      ))}
      {/* With a database, the files are its tables, and the code cannot open them. */}
      {Object.entries(data.database ? {} : data.files).map(([name, contents]) => (
        <div key={name} className="mb-4">
          <p className="font-bold">{text.dataFile(name)}</p>
          <pre
            lang="en"
            className="code mt-2 max-h-80 overflow-auto"
            tabIndex={0}
            role="region"
            aria-label={`${text.dataFile(name)}: ${data.title}`}
          >
            <code>{contents}</code>
          </pre>
        </div>
      ))}
      {mounted ? (
        <CodeEditor
          value={code}
          onChange={changeCode}
          label={`${text.codeEditor}: ${data.title}`}
          describedBy={helpId}
          language={data.language}
        />
      ) : (
        <pre className="code min-h-[10rem]" tabIndex={0} role="region" aria-label={`${text.starterCode}: ${data.title}`}>
          <code>{data.starter}</code>
        </pre>
      )}
      <p id={helpId} className="mt-2 text-base text-ink-soft">
        {text.editorHelp}
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Control onClick={() => perform("run")} off={blocked} secondary>
          {text.run}
        </Control>
        <Control onClick={() => perform("check")} off={blocked}>
          {text.check}
        </Control>
        <Control onClick={() => python.stop()} off={!active} secondary>
          {text.stop}
        </Control>
      </div>

      <div role="status" className="mt-4 min-h-[1lh] font-bold">
        {phase === "loading" && data.packages.length > 0
          ? text.loadingPackages
          : statusText(phase, result, output.text !== "", text)}
      </div>
      {outcome?.status === "load-failed" && (
        <div className="mt-3">
          <Control onClick={() => perform(result!.action)} off={blocked}>
            {text.tryAgain}
          </Control>
        </div>
      )}

      {output.text && (
        <div className="mt-3">
          <p className="text-base">{text.sampleOutput}</p>
          <pre
            className="max-h-80 overflow-auto bg-ink px-5 py-3 font-mono text-base text-white"
            tabIndex={0}
            role="region"
            aria-label={`${text.sampleOutput}: ${data.title}`}
          >
            {output.text}
          </pre>
          {output.cut && <p className="mt-2">{text.outputCut}</p>}
        </div>
      )}
      {table && (
        <div className="mt-3">
          <DataTable
            title={text.queryResult}
            context={data.title}
            columns={table.columns.map((name) => ({ name }))}
            rows={table.rows}
          >
            {table.count > table.rows.length && <p className="mt-2">{text.queryRowsCut(table.rows.length)}</p>}
          </DataTable>
        </div>
      )}
      {finished?.notices.map(({ line }) => (
        <div key={line} className="mt-4 border-s-8 border-line bg-mist px-5 py-4">
          <p className="font-bold">{text.noticeOnLine(line)}</p>
          <p className="mt-2">{text.ignoredChange}</p>
        </div>
      ))}
      {finished?.error && <ErrorDetails error={finished.error} code={result!.code} text={text} context={data.title} />}
      {reports.length > 0 && (
        <ul role="list" className="mt-4 space-y-2">
          {reports.map((report) => (
            <Report key={report.id} report={report} message={data.messages[report.id]} lang={contentLocale} code={result!.code} text={text} title={data.title} />
          ))}
        </ul>
      )}
      {lab?.passedAt && <p className="mt-4 font-bold">✓ {text.exercisePassed}</p>}

      <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-4">
        <Control onClick={() => setHintCount(hintCount + 1)} off={hintCount >= data.hints.length} secondary>
          {hintCount < data.hints.length ? text.showHint(hintCount + 1, data.hints.length) : text.noMoreHints}
        </Control>
        <Control onClick={() => setResetting(true)} off={!ready || active || code === data.starter} secondary>
          {text.resetCode}
        </Control>
      </div>
      <ol lang={contentLocale} aria-live="polite" className="list-decimal ps-6">
        {data.hints.slice(0, hintCount).map((hint) => (
          <li key={hint} className="mt-3">
            {hint}
          </li>
        ))}
      </ol>
      {lab?.attempted && (
        <details className="mt-4">
          <summary className="link cursor-pointer font-bold">{text.showSolution}</summary>
          <p className="mt-2">{text.solutionNote}</p>
          <pre className="code mt-2" tabIndex={0} role="region" aria-label={`${text.solution}: ${data.title}`}>
            <code>{data.solution}</code>
          </pre>
        </details>
      )}

      {resetting && (
        <ConfirmDialog
          title={text.resetTitle}
          message={text.resetText}
          cancelLabel={text.cancel}
          confirmLabel={text.resetConfirm}
          onClose={(confirmed) => {
            setResetting(false);
            if (confirmed) changeCode(data.starter);
          }}
        />
      )}
    </div>
  );
}

type ControlProps = { onClick: () => void; off: boolean; secondary?: boolean; children: ReactNode };

/** Uses `aria-disabled`, because a button that becomes `disabled` loses the keyboard focus. */
function Control({ onClick, off, secondary = false, children }: ControlProps) {
  return (
    <button
      type="button"
      className={secondary ? "button button-secondary" : "button"}
      aria-disabled={off}
      onClick={() => {
        if (!off) onClick();
      }}
    >
      {children}
    </button>
  );
}

type ErrorDetailsProps = {
  error: PythonError;
  code: string;
  text: Dictionary;
  /** Where the error is shown. A page can show the same line number several times, and each region needs its own name. */
  context: string;
};

function ErrorDetails({ error, code, text, context }: ErrorDetailsProps) {
  const explanation = explainError(error, text);
  const line = error.line === null ? undefined : code.split("\n")[error.line - 1];
  const message = errorMessage(error);
  const title = error.line === null ? text.error : text.errorOnLine(error.line);
  return (
    <div className="mt-4 border-s-8 border-ink bg-mist px-5 py-4">
      <p className="font-bold">{title}</p>
      {line !== undefined && (
        <pre data-error-line className="mt-2 overflow-x-auto font-mono text-base" tabIndex={0} role="region" aria-label={`${title}: ${context}`}>
          <code>{line}</code>
        </pre>
      )}
      {message && (
        <p lang="en" className="mt-2 font-mono text-base">
          {message}
        </p>
      )}
      {explanation && <p className="mt-2">{explanation}</p>}
    </div>
  );
}

/** The original message, if there is one. The database's messages mean more without a Python name. */
function errorMessage({ type, message, sql }: PythonError): string {
  if (sql) return message;
  if (type === "InputNotSupported") return "";
  return message ? `${type}: ${message}` : type;
}

type ReportProps = {
  report: CheckReport;
  message: string | undefined;
  lang: Locale;
  code: string;
  text: Dictionary;
  /** Title of the exercise. */
  title: string;
};

function Report({ report, message, lang, code, text, title }: ReportProps) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="font-bold">
        {report.passed ? "✓" : "✗"}
      </span>
      <div className="min-w-0 flex-1">
        <span className="font-bold">{report.passed ? text.checkPassed : text.checkFailed}</span>{" "}
        <span lang={lang}>{message}</span>
        {report.problem?.type === "missing-variable" && <p>{text.missingVariable(report.problem.name)}</p>}
        {report.problem?.type === "student-error" && (
          <ErrorDetails error={report.problem.error} code={code} text={text} context={`${title}, ${message}`} />
        )}
      </div>
    </li>
  );
}

/** Empty after a run, and when the code failed before anything was checked. */
function checkReports({ outcome }: TaskResult): CheckReport[] {
  return outcome.status === "finished" && "checks" in outcome.result ? (outcome.result as CheckResult).checks : [];
}

function isPassed(result: TaskResult): boolean {
  const reports = checkReports(result);
  return reports.length > 0 && reports.every((report) => report.passed);
}

/** One short sentence, because screen readers announce it whenever it changes. */
function statusText(phase: string, result: TaskResult | undefined, hasOutput: boolean, text: Dictionary): string {
  if (phase === "loading") return text.loadingPython;
  if (phase === "running") return text.running;
  if (phase === "long") return text.runningLong;
  if (!result) return "";
  const { outcome } = result;
  if (outcome.status === "stopped") return text.stopped;
  if (outcome.status === "load-failed") return text.loadFailed;
  if (outcome.status === "crashed") return text.crashed;
  if (outcome.result.error) return text.finishedWithError;
  if (result.action === "check") {
    const reports = checkReports(result);
    if (isPassed(result)) return text.allChecksPassed;
    return text.checksPassed(reports.filter((report) => report.passed).length, reports.length);
  }
  if (outcome.result.table) return text.queryRows(outcome.result.table.count, outcome.result.table.more);
  return hasOutput ? text.finished : text.finishedWithoutOutput;
}
