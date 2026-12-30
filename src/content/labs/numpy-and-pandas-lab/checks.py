import pandas as pd


STATIONS = ["Park", "Harbor", "Museum", "Old Town", "Market"]
AVERAGES = [50.5, 40.0, 27.0, 21.0, 15.0]

OTHER = """station,member,minutes,price
Bridge,yes,10,2
Airport,no,,3
Zoo,no,40,8
Airport,yes,20,3
Bridge,no,15,4.5
Zoo,yes,,2
Zoo,no,25,5
Airport,no,,1
"""


def _other(result):
    return result.rerun_with_files({"trips.csv": OTHER})


def _same(values, expected):
    return len(values) == len(expected) and all(abs(a - b) < 0.001 for a, b in zip(values, expected))


def _price_per_minute_is_right(run):
    known = run.variables["known"]
    return _same(list(known["price_per_minute"]), list(known["price"] / known["minutes"]))


def _stations(run):
    """The stations and their averages. A summary can be one column or a table with that column."""
    summary = run.variables["by_station"]
    if isinstance(summary, pd.DataFrame):
        summary = summary["minutes"]
    return list(summary.index), list(summary)


def counts_the_gaps(result):
    return result.variables["missing"] == 5


def removes_the_gaps(result):
    known = result.variables["known"]
    return len(known) == 35 and known["minutes"].isna().sum() == 0


def adds_the_price_per_minute(result):
    return _price_per_minute_is_right(result)


def finds_the_averages(result):
    return dict(zip(*_stations(result))).keys() == set(STATIONS) and _same(
        sorted(_stations(result)[1]), sorted(AVERAGES)
    )


def sorts_the_stations(result):
    return _stations(result)[0] == STATIONS


def works_with_another_file(result):
    other = _other(result)
    if other.error is not None:
        return False
    stations, averages = _stations(other)
    return (
        other.variables["missing"] == 3
        and len(other.variables["known"]) == 5
        and _price_per_minute_is_right(other)
        and stations == ["Zoo", "Airport", "Bridge"]
        and _same(averages, [32.5, 20, 12.5])
    )


def prints_the_report(result):
    return all(
        run.output.strip() == f"{missing}\n{run.variables['by_station']}"
        for run, missing in ((result, 5), (_other(result), 3))
    )
