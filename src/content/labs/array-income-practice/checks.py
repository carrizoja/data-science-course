import numpy as np


def _same(values, expected):
    return len(values) == len(expected) and all(abs(a - b) < 0.001 for a, b in zip(values, expected))


def _other(result):
    return result.rerun(prices=np.array([1, 6]), units=np.array([7, 3]))


def calculates_each_income(result):
    return _same(result.variables["income"], [30, 40, 20])


def calculates_the_total(result):
    return result.variables["total"] == 90


def works_with_other_data(result):
    other = _other(result)
    return other.error is None and _same(other.variables["income"], [7, 18]) and other.variables["total"] == 25


def prints_the_total(result):
    return result.output.strip() == "90" and _other(result).output.strip() == "25"
