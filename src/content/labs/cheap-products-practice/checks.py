OTHER = """name,city,price
North,Lima,79
South,Lima,81
East,Quito,20
"""


def _other(result):
    return result.rerun_with_files({"hotels.csv": OTHER})


def keeps_the_cheap_hotels(result):
    return list(result.variables["cheap"]["name"]) == ["Old Mill", "Garden", "The Corner"]


def works_with_another_file(result):
    other = _other(result)
    return other.error is None and list(other.variables["cheap"]["name"]) == ["North", "East"]


def prints_two_columns(result):
    return all(
        run.output.strip() == str(run.variables["cheap"][["name", "price"]]).strip()
        for run in (result, _other(result))
    )
