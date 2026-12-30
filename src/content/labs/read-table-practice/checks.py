import pandas as pd


OTHER = "day,adults,children\nMonday,5,1\nTuesday,6,2\nWednesday,7,3\nThursday,8,4\n"


def reads_the_table(result):
    visits = result.variables["visits"]
    return isinstance(visits, pd.DataFrame) and list(visits["adults"]) == [42, 38, 51, 47, 60, 95, 88, 40]


def counts_the_rows(result):
    return result.variables["rows"] == 8


def works_with_another_file(result):
    other = result.rerun_with_files({"visits.csv": OTHER})
    return other.error is None and other.variables["rows"] == 4


def prints_the_first_rows(result):
    other = result.rerun_with_files({"visits.csv": OTHER})
    return other.error is None and all(
        run.output.strip() == f"{run.variables['visits'].head(3)}\n{rows}".strip()
        for run, rows in ((result, 8), (other, 4))
    )
