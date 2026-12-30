OTHER = """parcel,price,insurance
Q1,1,
Q2,2,3.5
"""


def _other(result):
    return result.rerun_with_files({"parcels.csv": OTHER})


def fills_the_gaps(result):
    return list(result.variables["parcels"]["insurance"]) == [3, 0, 2, 0, 4]


def adds_the_total(result):
    return list(result.variables["parcels"]["total"]) == [11, 12, 7, 10, 11]


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and list(other.variables["parcels"]["total"]) == [1, 5.5]
        and abs(other.variables["income"] - 6.5) < 0.001
    )


def prints_the_income(result):
    return all(
        abs(run.variables["income"] - income) < 0.001 and run.output.strip() in (str(income), f"{income:g}")
        for run, income in ((result, 51.0), (_other(result), 6.5))
    )
