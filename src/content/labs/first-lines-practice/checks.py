import ast


def _lines(result):
    return result.output.strip().splitlines()


def prints_python(result):
    lines = _lines(result)
    return len(lines) > 0 and lines[0] == "Python"


def _has_quoted_three(result):
    return any(
        isinstance(node, ast.Constant) and isinstance(node.value, str) and "3" in node.value
        for node in ast.walk(result.tree)
    )


def prints_number(result):
    lines = _lines(result)
    return len(lines) == 2 and lines[1] == "3" and not _has_quoted_three(result)
