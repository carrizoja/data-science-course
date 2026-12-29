def _says(result, score, expected):
    again = result.rerun(score=score)
    return (
        again.error is None
        and again.variables.get("message") == expected
        and again.output.strip() == expected
    )


def passes_at_sixty(result):
    return _says(result, 60, "Pass")


def fails_below_sixty(result):
    return _says(result, 59, "Fail")
