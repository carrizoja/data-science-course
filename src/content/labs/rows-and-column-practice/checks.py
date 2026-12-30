OTHER = """name,group,score
Kim,B,50
Sam,A,100
Zoe,B,75
"""


def _other(result):
    return result.rerun_with_files({"students.csv": OTHER})


def _prints(run, average):
    lines = run.output.split()
    return len(lines) == 1 and abs(float(lines[0]) - average) < 0.001


def chooses_the_scores(result):
    return list(result.variables["scores"]) == [70, 85, 91]


def calculates_the_average(result):
    return abs(result.variables["average"] - 82) < 0.001


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and list(other.variables["scores"]) == [50, 75]
        and abs(other.variables["average"] - 62.5) < 0.001
    )


def prints_the_average(result):
    return _prints(result, 82) and _prints(_other(result), 62.5)
