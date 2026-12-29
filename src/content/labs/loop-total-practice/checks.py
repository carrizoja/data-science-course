import ast


def sums_the_list(result):
    return result.variables.get("total") == 13 and result.output.strip() == "13"


def uses_a_loop(result):
    return any(isinstance(node, (ast.For, ast.While)) for node in ast.walk(result.tree))


def works_with_other_lists(result):
    other = result.rerun(numbers=[10, 20, 30])
    empty = result.rerun(numbers=[])
    return (
        other.error is None
        and other.variables.get("total") == 60
        and other.output.strip() == "60"
        and empty.error is None
        and empty.variables.get("total") == 0
        and empty.output.strip() == "0"
    )
