OTHER = [
    {"product": "rose", "category": "plant", "units": 4},
    {"product": "tea", "category": "drink", "units": 1},
    {"product": "fern", "category": "plant", "units": 3},
]


def adds_up_each_category(result):
    return result.variables["totals"] == {"drink": 16, "food": 13, "gift": 2}


def works_with_another_table(result):
    other = result.rerun(sales=OTHER)
    return other.error is None and other.variables["totals"] == {"plant": 7, "drink": 1}


def prints_the_totals(result):
    other = result.rerun(sales=OTHER)
    return (
        result.output.strip() == str(result.variables["totals"])
        and other.output.strip() == str(other.variables["totals"])
    )
