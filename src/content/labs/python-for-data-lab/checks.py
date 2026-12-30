OTHER = """product,category,units,price
rose, Plant,3,4
fern,PLANT ,,6
pen,office,0,2
desk,Office,2,30.5
fern,plant,1,6
lamp,Office,,20
"""


def _other(result):
    return result.rerun_with_files({"sales.csv": OTHER})


def _reports(result, categories, last):
    """The categories can come in any order, because any order is a correct report."""
    lines = result.output.strip().splitlines()
    return result.error is None and sorted(lines[:-1]) == categories and lines[-1:] == [last]


def cleans_a_category(result):
    clean_category = result.variables["clean_category"]
    return clean_category(" Hot FOOD ") == "hot food" and clean_category("gift") == "gift"


def adds_up_the_income(result):
    return result.variables["income"] == {"drink": 150.5, "food": 135, "gift": 36.5}


def counts_skipped_rows(result):
    return result.variables["skipped"] == 3 and _other(result).variables["skipped"] == 2


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and other.variables["income"] == {"plant": 18, "office": 61}
        and other.variables["skipped"] == 2
    )


def prints_the_report(result):
    return _reports(result, ["drink: 150.5", "food: 135.0", "gift: 36.5"], "skipped: 3") and _reports(
        _other(result), ["office: 61.0", "plant: 18.0"], "skipped: 2"
    )
