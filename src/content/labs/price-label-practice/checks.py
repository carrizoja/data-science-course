def returns_the_label(result):
    price_label = result.variables["price_label"]
    return (
        price_label("Milk", 1.5) == "Milk costs 1.5 euros."
        and price_label("Green tea", 3) == "Green tea costs 3 euros."
    )


def prints_both_labels(result):
    return result.output.strip().splitlines() == ["Tea costs 2 euros.", "Cake costs 4 euros."]
