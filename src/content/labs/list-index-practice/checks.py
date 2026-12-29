def _matches(result, colors, first, last):
    again = result.rerun(colors=colors)
    return (
        again.error is None
        and again.variables.get("first") == first
        and again.variables.get("last") == last
        and again.variables.get("count") == len(colors)
        and again.output.strip().splitlines() == [first, last]
    )


def first_and_last(result):
    return _matches(result, ["red", "green", "blue"], "red", "blue")


def works_with_other_lists(result):
    return _matches(result, ["yellow", "purple"], "yellow", "purple")
