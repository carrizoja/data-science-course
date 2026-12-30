"""Runs and checks student code. Loaded into Pyodide by runtime.ts.

`emit(text, cut)` receives output while code runs. `cut` is true once the
output limit is reached. Results are returned as JSON.
"""

import ast
import builtins
import io
import json
import sys
import traceback
import types
import warnings

OUTPUT_LIMIT = 10_000
MESSAGE_LIMIT = 1_000
CHUNK_SIZE = 1_000
STUDENT_FILE = "<exercise>"
CHECKS_FILE = "<checks>"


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


class MissingVariable(Exception):
    pass


class Variables(dict):
    def __missing__(self, name):
        raise MissingVariable(name)


class Result:
    """What a check can look at. See decision 6 in the course platform design."""

    def __init__(self, code, output, variables, error):
        self._code = code
        self.output = output
        self.variables = variables
        self.error = error

    @property
    def tree(self):
        return ast.parse(self._code)

    def rerun(self, **values):
        """Runs the code again with other starting values for its variables."""
        global _rerun_error
        again = _execute(self._code, Output(), values)
        _rerun_error = _rerun_error or again.error
        return again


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
    if len(message) > MESSAGE_LIMIT:
        message = message[:MESSAGE_LIMIT] + "…"
    return {"type": kind, "message": message, "line": line}


def _execute(code, output, values=None):
    global _input_error
    _input_error = None
    namespace = {"__name__": "__main__", "__builtins__": builtins}
    streams = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = output
    error = None
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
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
    return Result(code, output.text(), variables, _input_error or error)


def run(code, emit):
    return json.dumps({"error": _execute(code, Output(emit)).error})


def _load_checks(source):
    namespace = {"__name__": "checks"}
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


def _run_check(function, result):
    global _input_error, _rerun_error
    _input_error = _rerun_error = None
    problem = None
    passed = False
    student_error = None
    streams = sys.stdout, sys.stderr
    # Text that the student's functions print while a check calls them is not program output.
    sys.stdout = sys.stderr = Output()
    try:
        answer = function(result)
        if isinstance(answer, bool):
            passed = answer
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


def check(code, checks, emit):
    functions = _load_checks(checks)
    result = _execute(code, Output(emit))
    reports = [] if result.error else [_run_check(function, result) for function in functions]
    return json.dumps({"error": result.error, "checks": reports})
