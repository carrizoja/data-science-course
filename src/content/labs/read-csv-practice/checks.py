def prints_the_cities(result):
    return result.output.strip().splitlines() == ["Lima", "Oslo", "Cairo", "Quito", "Kyoto"]


def reads_the_file(result):
    other = result.rerun_with_files({"cities.csv": "city,country,visitors\nRome,Italy,90\nPune,India,35\n"})
    return other.error is None and other.output.strip().splitlines() == ["Rome", "Pune"]
