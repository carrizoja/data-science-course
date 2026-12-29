def prints_total(result):
    return result.variables.get("total") == 12 and result.output.strip() == "12"


def works_with_other_values(result):
    again = result.rerun(price=5, quantity=6)
    return again.error is None and again.variables.get("total") == 30 and again.output.strip() == "30"
