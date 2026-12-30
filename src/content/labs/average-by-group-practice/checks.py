import pandas as pd


OTHER = """student,course,score
Kim,science,50
Sam,history,80
Pia,science,75
"""


def _other(result):
    return result.rerun_with_files({"exams.csv": OTHER})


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


def calculates_the_averages(result):
    return _same(_summary(result, "averages", "score"), ["art", "math", "music"], [75, 80, 67.5])


def works_with_another_file(result):
    other = _other(result)
    return other.error is None and _same(
        _summary(other, "averages", "score"), ["history", "science"], [80, 62.5]
    )


def prints_the_averages(result):
    return all(
        run.output.strip() == str(run.variables["averages"]).strip() for run in (result, _other(result))
    )
