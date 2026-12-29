def _appends(result, start, expected):
    again = result.rerun(tasks=start)
    return (
        again.error is None
        and again.variables.get("tasks") == expected
        and again.output.strip() == str(len(expected))
    )


def appends_both(result):
    return _appends(result, ["read"], ["read", "practice", "rest"])


def works_with_other_lists(result):
    return _appends(result, ["wake", "eat"], ["wake", "eat", "practice", "rest"])
