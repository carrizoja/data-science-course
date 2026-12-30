OTHER = """product,price,units
ball,5,2
rope,2.5,10
net,30,3
bat,12,1
"""


def _other(result):
    return result.rerun_with_files({"products.csv": OTHER})


def _income_is_right(products):
    return bool((abs(products["income"] - products["price"] * products["units"]) < 0.001).all())


def adds_the_income(result):
    return _income_is_right(result.variables["products"])


def sorts_the_table(result):
    return list(result.variables["best"]["product"]) == ["chair", "desk", "mug", "rug", "lamp", "pen"]


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and _income_is_right(other.variables["products"])
        and list(other.variables["best"]["product"]) == ["net", "rope", "bat", "ball"]
    )


def prints_the_first_rows(result):
    return all(
        run.output.strip() == str(run.variables["best"].head(3)).strip() for run in (result, _other(result))
    )
