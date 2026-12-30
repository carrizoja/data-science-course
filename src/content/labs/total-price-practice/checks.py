def returns_the_total(result):
    total_price = result.variables["total_price"]
    return total_price(5, 2) == 10 and total_price(7, 0) == 0


def stores_the_total(result):
    return result.variables["total"] == 12


def prints_the_total(result):
    return result.output.strip() == "12"
