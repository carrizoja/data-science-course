def converts_text(result):
    return isinstance(result.variables.get("number"), int) and result.variables.get("number") == 25


def prints_later(result):
    return result.variables.get("later") == 30 and result.output.strip() == "30"


def works_with_other_text(result):
    again = result.rerun(number_text="40")
    return again.error is None and again.variables.get("later") == 45 and again.output.strip() == "45"
