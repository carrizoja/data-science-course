OTHER = """flat,area,rooms,rent
H1,center,1,500
H2,south,2,640
H3,center,4,899
H4,north,2,1000
H5,center,2,650
"""


def _other(result):
    return result.rerun_with_files({"flats.csv": OTHER})


def _flats(run, name):
    return list(run.variables[name]["flat"])


def finds_central_flats(result):
    return _flats(result, "central") == ["A1", "G7"]


def finds_small_flats(result):
    return _flats(result, "small") == ["C3", "D4", "F6"]


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and _flats(other, "central") == ["H1", "H3", "H5"]
        and _flats(other, "small") == ["H1", "H2"]
    )


def prints_both_numbers(result):
    return result.output.split() == ["2", "3"] and _other(result).output.split() == ["3", "2"]
