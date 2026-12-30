def returns_the_price(result):
    find_price = result.variables["find_price"]
    return find_price({"milk": 5}, "milk") == 5 and find_price({"tea": 7, "water": 1}, "water") == 1


def handles_a_missing_product(result):
    find_price = result.variables["find_price"]
    return find_price({"milk": 5}, "bread") == 0 and find_price({}, "tea") == 0


def prints_both_prices(result):
    other = result.rerun(prices={"tea": 8, "juice": 6})
    return (
        result.output.split() == ["2", "0"]
        and other.error is None
        and other.output.split() == ["8", "6"]
    )
