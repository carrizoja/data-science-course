OTHER = [4, 6, 8, 2, 5]


def _other(result):
    return result.rerun(scores=OTHER)


def computes_total(result):
    other = _other(result)
    return (
        result.variables.get("total") == 30
        and other.error is None
        and other.variables.get("total") == 25
    )


def computes_average(result):
    other = _other(result)
    return (
        result.variables.get("average") == 7.5
        and other.error is None
        and other.variables.get("average") == 5.0
    )


def finds_highest(result):
    other = _other(result)
    return (
        result.variables.get("highest") == 10
        and other.error is None
        and other.variables.get("highest") == 8
    )


def counts_passing(result):
    other = _other(result)
    return (
        result.variables.get("passed") == 3
        and other.error is None
        and other.variables.get("passed") == 2
    )


def prints_every_value(result):
    other = _other(result)
    return (
        result.output.strip().splitlines() == ["30", "7.5", "10", "3"]
        and other.error is None
        and other.output.strip().splitlines() == ["25", "5.0", "8", "2"]
    )
