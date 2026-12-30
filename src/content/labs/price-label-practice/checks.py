def returns_the_label(result):
    price_label = result.variables["price_label"]
    return (
        price_label("Milk", 1.5) == "Milk costs 1.5 euros."
        and price_label("Green tea", 3) == "Green tea costs 3 euros."
    )


def prints_the_label(result):
    other = result.rerun(item="Cake", cost=4)
    return (
        result.output.strip() == "Tea costs 2 euros."
        and other.error is None
        and other.output.strip() == "Cake costs 4 euros."
    )
