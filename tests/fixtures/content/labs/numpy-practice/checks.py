import numpy as np


def calculates_total(result):
    again = result.rerun(units=np.array([1, 5, 9]))
    return result.variables["total"] == 7 and again.variables["total"] == 15
