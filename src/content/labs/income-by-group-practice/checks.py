import pandas as pd


OTHER = """region,units,price
north,1,2
coast,3,5
hills,10,4
coast,1,1
"""


def _other(result):
    return result.rerun_with_files({"orders.csv": OTHER})


def _summary(run, name, column):
    """The groups and their values. A summary can be one column or a table with that column."""
    summary = run.variables[name]
    if isinstance(summary, pd.DataFrame):
        summary = summary[column]
    return list(summary.index), list(summary)


def _same(summary, groups, values):
    return (
        summary[0] == groups
        and len(summary[1]) == len(values)
        and all(abs(a - b) < 0.001 for a, b in zip(summary[1], values))
    )


def calculates_the_income(result):
    groups, values = _summary(result, "by_region", "income")
    expected = {"south": 95, "north": 70, "west": 54, "east": 44}
    return set(groups) == set(expected) and all(
        abs(value - expected[group]) < 0.001 for group, value in zip(groups, values)
    )


def sorts_the_regions(result):
    return _summary(result, "by_region", "income")[0] == ["south", "north", "west", "east"]


def works_with_another_file(result):
    other = _other(result)
    return other.error is None and _same(
        _summary(other, "by_region", "income"), ["hills", "coast", "north"], [40, 16, 2]
    )


def prints_the_summary(result):
    return all(
        run.output.strip() == str(run.variables["by_region"]).strip() for run in (result, _other(result))
    )
