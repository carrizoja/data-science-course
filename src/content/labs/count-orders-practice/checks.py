def counts_the_orders(result):
    return result.variables["counts"] == {"coffee": 3, "tea": 2, "juice": 1}


def works_with_other_orders(result):
    other = result.rerun(orders=["water", "tea", "water", "water"])
    return other.error is None and other.variables["counts"] == {"water": 3, "tea": 1}


def prints_the_counts(result):
    other = result.rerun(orders=["water", "tea", "water"])
    return (
        result.output.strip() == str(result.variables["counts"])
        and other.output.strip() == str(other.variables["counts"])
    )
