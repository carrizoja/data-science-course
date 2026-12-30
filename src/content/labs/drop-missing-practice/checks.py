OTHER = """runner,minutes,age
Kim,30,20
Sam,,19
Pia,45,
Rui,,50
Ona,,33
"""


def _other(result):
    return result.rerun_with_files({"runs.csv": OTHER})


def _prints(run, missing, average):
    lines = run.output.split()
    return len(lines) == 2 and lines[0] == str(missing) and abs(float(lines[1]) - average) < 0.001


def counts_the_gaps(result):
    return result.variables["missing"] == 2


def keeps_the_right_rows(result):
    return list(result.variables["finished"]["runner"]) == ["Ana", "Eva", "Tom", "Leo", "Zoe"]


def calculates_the_average(result):
    return abs(result.variables["average"] - 50) < 0.001


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and other.variables["missing"] == 3
        and list(other.variables["finished"]["runner"]) == ["Kim", "Pia"]
        and abs(other.variables["average"] - 37.5) < 0.001
    )


def prints_both_results(result):
    return _prints(result, 2, 50) and _prints(_other(result), 3, 37.5)
