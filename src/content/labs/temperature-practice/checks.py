def _label(result, temperature, expected):
    again = result.rerun(temperature=temperature)
    return (
        again.error is None
        and again.variables.get("label") == expected
        and again.output.strip() == expected
    )


def freezing(result):
    return _label(result, -5, "Freezing")


def cool(result):
    return _label(result, 0, "Cool") and _label(result, 15, "Cool")


def warm(result):
    return _label(result, 20, "Warm") and _label(result, 25, "Warm")
