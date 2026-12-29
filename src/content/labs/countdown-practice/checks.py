import ast


def counts_down(result):
    return result.output.strip().splitlines() == ["5", "4", "3", "2", "1", "Go!"]


def uses_a_while_loop(result):
    return any(isinstance(node, ast.While) for node in ast.walk(result.tree))


def works_with_other_starts(result):
    again = result.rerun(count=3)
    return again.error is None and again.output.strip().splitlines() == ["3", "2", "1", "Go!"]
