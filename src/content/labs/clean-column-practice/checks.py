OTHER = """person,city
1,Bogota
2, LIMA 
3,Lima
"""


def _other(result):
    return result.rerun_with_files({"survey.csv": OTHER})


def cleans_the_column(result):
    expected = ["lima", "lima", "quito", "lima", "quito", "cusco", "lima", "quito"]
    return list(result.variables["survey"]["city"]) == expected


def counts_the_people(result):
    return result.variables["from_lima"] == 4


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and list(other.variables["survey"]["city"]) == ["bogota", "lima", "lima"]
        and other.variables["from_lima"] == 2
    )


def prints_the_result(result):
    return result.output.strip() == "4" and _other(result).output.strip() == "2"
