def _row(product, category, price):
    return {"product": product, "category": category, "price": price}


def returns_the_names(result):
    return result.variables["cheap_drinks"](result.variables["products"]) == ["tea", "water"]


def uses_both_conditions(result):
    cheap_drinks = result.variables["cheap_drinks"]
    return (
        cheap_drinks([_row("bread", "food", 1), _row("milk", "drink", 2)]) == ["milk"]
        and cheap_drinks([_row("juice", "drink", 5), _row("soda", "drink", 3), _row("milk", "drink", 2)]) == ["milk"]
    )


def works_with_another_table(result):
    cheap_drinks = result.variables["cheap_drinks"]
    return (
        cheap_drinks([_row("milk", "drink", 2), _row("soda", "drink", 1)]) == ["milk", "soda"]
        and cheap_drinks([_row("soup", "food", 6)]) == []
    )


def prints_the_names(result):
    other = result.rerun(products=[_row("milk", "drink", 2), _row("soup", "food", 6)])
    return (
        result.output.strip() == "['tea', 'water']"
        and other.error is None
        and other.output.strip() == "['milk']"
    )
