OTHER = [{"product": "milk", "price": 5, "units": 3}, {"product": "juice", "price": 1, "units": 4}]


def calculates_the_income(result):
    return result.variables["income"] == 62


def works_with_another_table(result):
    other = result.rerun(sales=OTHER)
    return (
        other.error is None
        and other.variables["income"] == 19
        and result.rerun(sales=[]).variables["income"] == 0
    )


def prints_the_income(result):
    return result.output.strip() == "62" and result.rerun(sales=OTHER).output.strip() == "19"
