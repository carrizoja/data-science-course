def changes_the_price(result):
    other = result.rerun(product={"name": "Tea", "price": 2})
    return (
        result.variables["product"].get("price") == 4
        and result.variables["product"].get("name") == "Coffee"
        and other.variables["product"].get("name") == "Tea"
    )


def adds_the_stock(result):
    return result.variables["product"].get("stock") == 20


def prints_the_price(result):
    return result.output.strip() == "4"
