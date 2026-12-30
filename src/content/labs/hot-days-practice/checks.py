import numpy as np


def _other(result):
    return result.rerun(temperatures=np.array([30, 40, 20, 32, 38, 26, 31, 31]))


def _prints(run, hot_days, average):
    lines = run.output.split()
    return len(lines) == 2 and lines[0] == str(hot_days) and abs(float(lines[1]) - average) < 0.001


def counts_the_hot_days(result):
    return result.variables["hot_days"] == 3


def calculates_the_average(result):
    return abs(result.variables["average"] - 30) < 0.001


def works_with_another_week(result):
    other = _other(result)
    return (
        other.error is None
        and other.variables["hot_days"] == 5
        and abs(other.variables["average"] - 31) < 0.001
    )


def prints_both_results(result):
    return _prints(result, 3, 30) and _prints(_other(result), 5, 31)
