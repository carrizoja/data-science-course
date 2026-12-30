OTHER = """dish,kind,price
pie,dessert,3.5
fish,main,14
tart,dessert,8
"""


def _other(result):
    return result.rerun_with_files({"dishes.csv": OTHER})


def _prices(result, kinds):
    dishes = result.variables["dishes"]
    return [price for kind, price in zip(dishes["kind"], dishes["price"]) if kind in kinds]


def raises_the_desserts(result):
    return _prices(result, ["dessert"]) == [5, 7]


def keeps_the_other_prices(result):
    return _prices(result, ["starter", "main"]) == [5, 11, 18, 7]


def works_with_another_file(result):
    other = _other(result)
    return other.error is None and list(other.variables["dishes"]["price"]) == [4.5, 14, 9]


def prints_the_table(result):
    return all(
        run.output.strip() == str(run.variables["dishes"]).strip() for run in (result, _other(result))
    )
