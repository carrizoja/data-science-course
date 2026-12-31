"""Runs and checks student code. Loaded into Pyodide by runtime.ts.

`emit(text, cut)` receives output while code runs. `cut` is true once the
output limit is reached. Results are returned as JSON.
"""

import ast
import builtins
import csv
import io
import json
import os
import re
import shutil
import sqlite3
import sys
import traceback
import types
import warnings

OUTPUT_LIMIT = 10_000
MESSAGE_LIMIT = 1_000
CHUNK_SIZE = 1_000
# Rows that a query can return to checks, and rows and characters per value that the page receives.
ROW_LIMIT = 1_000
SHOWN_ROWS = 100
SHOWN_VALUE = 200
STUDENT_FILE = "<exercise>"
CHECKS_FILE = "<checks>"
# Holds the data files of the exercise. Rebuilt before every execution.
WORK_FOLDER = "/exercise"


class InputNotSupported(BaseException):
    """Not an Exception, so that student code with `except Exception` does not hide it."""


# Where the current run first called input(), because `except:` can hide the exception.
_input_error = None
# The first error of a rerun that the current check started.
_rerun_error = None


def _input(*args):
    global _input_error
    if _input_error is None:
        frame = sys._getframe()
        while frame and frame.f_code.co_filename != STUDENT_FILE:
            frame = frame.f_back
        line = frame.f_lineno if frame else None
        _input_error = {"type": "InputNotSupported", "message": "", "line": line}
    raise InputNotSupported()


builtins.input = _input


class Output(io.TextIOBase):
    """Keeps printed text up to the limit and sends it on in lines, like a terminal."""

    def __init__(self, emit=None):
        self.emit = emit
        self.kept = []
        self.waiting = []
        self.waiting_size = 0
        self.space = OUTPUT_LIMIT
        self.cut = False

    def writable(self):
        return True

    def write(self, text):
        size = len(text)
        if text and not self.cut:
            if size > self.space:
                text = text[: self.space]
                self.cut = True
            self.space -= len(text)
            self.kept.append(text)
            self.waiting.append(text)
            self.waiting_size += len(text)
            if self.cut or "\n" in text or self.waiting_size >= CHUNK_SIZE:
                self.send()
        return size

    def send(self):
        text = "".join(self.waiting)
        self.waiting.clear()
        self.waiting_size = 0
        if self.emit and (text or self.cut):
            self.emit(text, self.cut)

    def flush(self):
        if self.waiting:
            self.send()

    def text(self):
        return "".join(self.kept)


def _reset_files(files):
    """Leaves only the given files in the working folder, whatever earlier code did there."""
    os.chdir("/")
    if os.path.exists(WORK_FOLDER):
        shutil.rmtree(WORK_FOLDER)
    os.mkdir(WORK_FOLDER)
    os.chdir(WORK_FOLDER)
    for name, text in files.items():
        with open(name, "w", encoding="utf-8", newline="") as file:
            file.write(text)


def _create_tables(connection, files, database):
    """Makes a table of each CSV file. Column types come from the exercise, whatever the values are."""
    for name, text in files.items():
        table = name.removesuffix(".csv")
        header, *rows = [row for row in csv.reader(io.StringIO(text)) if row]
        types_ = database["columns"][table]
        columns = ", ".join(f"{column} {type_}" for column, type_ in zip(header, types_, strict=True))
        connection.execute(f"CREATE TABLE {table} ({columns})")
        places = ", ".join("?" * len(header))
        # SQLite converts the text to the type of the column.
        connection.executemany(
            f"INSERT INTO {table} VALUES ({places})", [[value or None for value in row] for row in rows]
        )
    connection.commit()


def _prepare_folder(files, database):
    """Puts the exercise's files, or the database made from them, in the working folder."""
    _reset_files({} if database else files)
    if database and database["file"]:
        connection = sqlite3.connect(database["file"])
        _create_tables(connection, files, database)
        connection.close()


# NumPy's display settings before any student code ran.
_numpy_display = None


def _reset_display():
    """Undoes display settings that earlier code changed in the packages that are loaded."""
    global _numpy_display
    if numpy := sys.modules.get("numpy"):
        _numpy_display = _numpy_display or numpy.get_printoptions()
        numpy.set_printoptions(**_numpy_display)
    if pandas := sys.modules.get("pandas"):
        # Not "all", which needs Matplotlib.
        pandas.reset_option("display")


def _watch_ignored_changes(lines):
    """Hides warnings, but collects the lines where a change to a table had no effect.

    Only for use inside `warnings.catch_warnings()`.
    """
    warnings.simplefilter("ignore")
    ignored_change = None
    if pandas := sys.modules.get("pandas"):
        ignored_change = pandas.errors.ChainedAssignmentError
        warnings.simplefilter("always", ignored_change)

    def note(message, category, filename, lineno, file=None, line=None):
        # Student code can change the filters, so other warnings can arrive here too.
        if category is ignored_change and filename == STUDENT_FILE and lineno not in lines:
            lines.append(lineno)

    warnings.showwarning = note


class MissingVariable(Exception):
    pass


class Variables(dict):
    def __missing__(self, name):
        raise MissingVariable(name)


class Result:
    """What a check can look at. See decision 6 in the course platform design."""

    def __init__(self, code, files, database, output, variables, error, notices):
        self._code = code
        self._files = files
        self._database = database
        self.output = output
        self.variables = variables
        self.error = error
        self._notices = notices

    @property
    def tree(self):
        return ast.parse(self._code)

    def rerun(self, **values):
        """Runs the code again with other starting values for its variables."""
        return self._again(self._files, values)

    def rerun_with_files(self, files):
        """Runs the code again with other contents for some of the exercise's files."""
        for name in files:
            if name not in self._files:
                raise ValueError(f"The lab has no file {name}")
        return self._again({**self._files, **files})

    def _again(self, files, values=None):
        global _rerun_error
        again = _execute(self._code, Output(), files, self._database, values)
        _rerun_error = _rerun_error or again.error
        return again

    def _report(self):
        """What the page receives, besides the checks."""
        return {"error": self.error, "notices": self._notices}


class QueryResult:
    """What a check of an SQL exercise can look at."""

    def __init__(self, query, files, database, columns=(), rows=(), more=False, error=None):
        self._files = files
        self._database = database
        self._more = more
        self.query = query
        self.columns = list(columns)
        self.rows = list(rows)
        self.error = error

    rerun_with_files = Result.rerun_with_files

    def _again(self, files):
        global _rerun_error
        again = _execute_query(self.query, files, self._database)
        _rerun_error = _rerun_error or again.error
        return again

    def _report(self):
        report = {"error": self.error, "notices": []}
        if not self.error:
            report["table"] = {
                "columns": self.columns,
                "rows": [[_shown(value) for value in row] for row in self.rows[:SHOWN_ROWS]],
                "count": len(self.rows),
                "more": self._more,
            }
        return report


def _shown(value):
    if value is None:
        return None
    text = str(value)
    return text if len(text) <= SHOWN_VALUE else text[:SHOWN_VALUE] + "…"


def _same_value(value, expected):
    if isinstance(value, (int, float)) and isinstance(expected, (int, float)):
        return abs(value - expected) < 0.001
    return value == expected


def _same_rows(result, expected, ordered=False):
    """Whether a query returned the expected rows. Checks of SQL exercises call it `same_rows`."""

    def same(row, other):
        return len(row) == len(other) and all(map(_same_value, row, other))

    if len(result.rows) != len(expected):
        return False
    if ordered:
        return all(map(same, result.rows, expected))
    missing = list(expected)
    for row in result.rows:
        match = next((index for index, other in enumerate(missing) if same(row, other)), None)
        if match is None:
            return False
        del missing[match]
    return True


def _sets(statement, name):
    """Whether an assignment such as `x = 1` or `x, y = 1, 2` sets the variable."""
    if isinstance(statement, ast.Assign):
        targets = statement.targets
    elif isinstance(statement, ast.AnnAssign) and statement.value:
        targets = [statement.target]
    else:
        return False
    return any(
        isinstance(node, ast.Name) and node.id == name and isinstance(node.ctx, ast.Store)
        for target in targets
        for node in ast.walk(target)
    )


def _replace_starting_values(tree, values):
    """Sets each variable to the given value right after its first top-level assignment."""
    injected = {}
    for name, value in values.items():
        for index, statement in enumerate(tree.body):
            if _sets(statement, name):
                key = f"__start_{name}__"
                injected[key] = value
                replacement = ast.Assign([ast.Name(name, ast.Store())], ast.Name(key, ast.Load()))
                ast.copy_location(replacement, statement)
                tree.body.insert(index + 1, ast.fix_missing_locations(replacement))
                break
        else:
            raise MissingVariable(name)
    return injected


def _library(details):
    """The package whose own code raised the error, if any."""
    path = details.stack[-1].filename if details.stack else ""
    package = path.partition("/site-packages/")[2].partition("/")[0]
    return package if package in ("numpy", "pandas") else None


def _sql_error(error):
    """The error of the database, which pandas wraps in its own."""
    for reason in (error, error.__cause__):
        if isinstance(reason, sqlite3.Error):
            return reason
    return None


def _describe(error):
    details = traceback.TracebackException.from_exception(error)
    kind = type(error).__name__
    line = None
    if isinstance(error, SyntaxError) and error.filename == STUDENT_FILE:
        line = error.lineno
        message = error.msg
    else:
        for frame in details.stack:
            if frame.filename == STUDENT_FILE:
                line = frame.lineno
        # Includes suggestions such as "Did you mean: 'name'?"
        text = "".join(details.format_exception_only()).strip()
        message = text.partition(": ")[2]
    if sql_error := _sql_error(error):
        message = str(sql_error)
    if len(message) > MESSAGE_LIMIT:
        message = message[:MESSAGE_LIMIT] + "…"
    description = {"type": kind, "message": message, "line": line}
    if library := _library(details):
        description["library"] = library
    if sql_error:
        description["sql"] = True
    return description


# The part of a database message that repeats a piece of the query.
_QUOTED_PART = re.compile(
    r'near "(.+)": syntax error|unrecognized token: "(.+)"'
    r"|(?:no such (?:column|table|function)|ambiguous column name|misuse of aggregate(?: function)?):? (\S+?)(?:\(\))?",
    re.DOTALL,
)


def _query_line(query, message):
    """The line of a mistake, which SQLite does not report. None if it is not certain."""
    if message == "incomplete input":
        return query.rstrip().count("\n") + 1
    if match := _QUOTED_PART.fullmatch(message):
        part = next(filter(None, match.groups()))
        places = [found.start() for found in re.finditer(rf"(?<!\w){re.escape(part)}(?!\w)", query)]
        if len(places) == 1:
            return query.count("\n", 0, places[0]) + 1
    return None


# A query can only read. PRAGMA settings are not enough, because a query can change them.
_READING = {
    sqlite3.SQLITE_SELECT,
    sqlite3.SQLITE_READ,
    sqlite3.SQLITE_FUNCTION,
    sqlite3.SQLITE_RECURSIVE,
}


def _execute_query(query, files, database):
    connection = sqlite3.connect(":memory:")
    try:
        _create_tables(connection, files, database)
        # Otherwise SQLite takes "Lima" as text, and the mistake would only appear in other databases.
        connection.setconfig(sqlite3.SQLITE_DBCONFIG_DQS_DML, False)
        connection.setlimit(sqlite3.SQLITE_LIMIT_LENGTH, 1_000_000)
        connection.set_authorizer(
            lambda action, *_: sqlite3.SQLITE_OK if action in _READING else sqlite3.SQLITE_DENY
        )
        try:
            cursor = connection.execute(query)
            rows = cursor.fetchmany(ROW_LIMIT + 1)
        except sqlite3.Error as reason:
            error = {**_describe(reason), "line": _query_line(query, str(reason))}
            return QueryResult(query, files, database, error=error)
        if cursor.description is None:
            error = {"type": "NoQuery", "message": "", "line": None, "sql": True}
            return QueryResult(query, files, database, error=error)
        columns = [column[0] for column in cursor.description]
        return QueryResult(query, files, database, columns, rows[:ROW_LIMIT], len(rows) > ROW_LIMIT)
    finally:
        connection.close()


def _execute(code, output, files, database=None, values=None):
    global _input_error
    _input_error = None
    _prepare_folder(files, database)
    namespace = {"__name__": "__main__", "__builtins__": builtins}
    streams = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = output
    error = None
    ignored_changes = []
    try:
        with warnings.catch_warnings():
            _watch_ignored_changes(ignored_changes)
            _reset_display()
            tree = compile(code, STUDENT_FILE, "exec", ast.PyCF_ONLY_AST, dont_inherit=True)
            if values:
                namespace.update(_replace_starting_values(tree, values))
            exec(compile(tree, STUDENT_FILE, "exec", dont_inherit=True), namespace)
    except (SystemExit, MissingVariable) as reason:
        if isinstance(reason, MissingVariable):
            raise
    except BaseException as reason:
        error = _describe(reason)
    finally:
        output.flush()
        sys.stdout, sys.stderr = streams
    variables = Variables(
        (name, value)
        for name, value in namespace.items()
        if not (name.startswith("__") and name.endswith("__"))
    )
    notices = [{"type": "ignored-change", "line": line} for line in ignored_changes]
    return Result(code, files, database, output.text(), variables, _input_error or error, notices)


def _start(code, emit, files, database):
    """Runs Python code, or a query when the database has no file for Python to open."""
    files, database = json.loads(files), json.loads(database)
    if database and not database["file"]:
        return _execute_query(code, files, database)
    return _execute(code, Output(emit), files, database)


def run(code, emit, files, database):
    """`files` is JSON, with the text of each file by name. `database` is JSON too, and can be null."""
    return json.dumps(_start(code, emit, files, database)._report())


def _load_checks(source, helpers):
    namespace = {"__name__": "checks", **helpers}
    exec(compile(source, CHECKS_FILE, "exec", dont_inherit=True), namespace)
    checks = [
        value
        for name, value in namespace.items()
        if isinstance(value, types.FunctionType)
        and value.__code__.co_filename == CHECKS_FILE
        and not name.startswith("_")
    ]
    if not checks:
        raise ValueError("The lab has no checks")
    return checks


def _is_answer(value):
    # Comparing NumPy or pandas values gives NumPy's own type for true and false.
    numpy = sys.modules.get("numpy")
    return isinstance(value, bool) or (numpy is not None and isinstance(value, numpy.bool))


def _run_check(function, result):
    global _input_error, _rerun_error
    _input_error = _rerun_error = None
    _prepare_folder(result._files, result._database)
    problem = None
    passed = False
    student_error = None
    streams = sys.stdout, sys.stderr
    # Text that the student's functions print while a check calls them is not program output.
    sys.stdout = sys.stderr = Output()
    try:
        answer = function(result)
        if _is_answer(answer):
            passed = bool(answer)
        else:
            problem = {"type": "check-error", "name": "The check did not return True or False"}
    except MissingVariable as reason:
        problem = {"type": "missing-variable", "name": reason.args[0]}
    except (Exception, InputNotSupported, SystemExit) as reason:
        text = f"{type(reason).__name__}: {reason}"
        problem = {"type": "check-error", "name": text[:MESSAGE_LIMIT]}
        error = _describe(reason)
        # Without a line in the student's code, the check itself failed.
        if error["line"] is not None:
            student_error = error
    finally:
        sys.stdout, sys.stderr = streams
    if not passed:
        # The student's own error explains more than what the check noticed because of it.
        student_error = _input_error or _rerun_error or student_error
        if student_error:
            problem = {"type": "student-error", "error": student_error}
    return {"id": function.__name__.replace("_", "-"), "passed": passed, "problem": problem}


def check(code, checks, emit, files, database):
    result = _start(code, emit, files, database)
    functions = _load_checks(checks, {"same_rows": _same_rows} if isinstance(result, QueryResult) else {})
    reports = [] if result.error else [_run_check(function, result) for function in functions]
    return json.dumps({**result._report(), "checks": reports})
