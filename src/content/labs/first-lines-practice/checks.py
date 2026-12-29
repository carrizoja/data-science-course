def _lines(result):
    return result.output.strip().splitlines()


def prints_python(result):
    lines = _lines(result)
    return len(lines) > 0 and lines[0] == "Python"


def prints_number(result):
    lines = _lines(result)
    return len(lines) == 2 and lines[1] == "3"
