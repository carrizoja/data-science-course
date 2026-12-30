def _other(result):
    return result.rerun(product={"name": "Tea", "price": 7})


def changes_the_price(result):
    product = result.variables["product"]
    other = _other(result).variables["product"]
    return (
        product.get("price") == 4
        and product.get("name") == "Coffee"
        and other.get("price") == 8
        and other.get("name") == "Tea"
    )


def adds_the_stock(result):
    return result.variables["product"].get("stock") == 20


def prints_the_price(result):
    return result.output.strip() == "4" and _other(result).output.strip() == "8"
