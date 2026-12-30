import numpy as np


def _same(values, expected):
    return len(values) == len(expected) and all(abs(a - b) < 0.001 for a, b in zip(values, expected))


OTHER = np.array([1, 20, 7])


def calculates_sale_prices(result):
    return _same(result.variables["sale_prices"], [2, 5, 3, 4])


def works_with_other_prices(result):
    other = result.rerun(prices=OTHER)
    return other.error is None and _same(other.variables["sale_prices"], [0.5, 10, 3.5])


def keeps_the_prices(result):
    return _same(result.variables["prices"], [4, 10, 6, 8])


def prints_the_result(result):
    other = result.rerun(prices=OTHER)
    return all(
        run.output.strip() == str(run.variables["sale_prices"]) for run in (result, other)
    )
