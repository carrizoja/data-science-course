def returns_the_range(result):
    temperature_range = result.variables["temperature_range"]
    return temperature_range([10, 25, 15]) == 15 and temperature_range([-5, -1]) == 4


def rounds_the_result(result):
    temperature_range = result.variables["temperature_range"]
    return temperature_range([0.1, 0.4]) == 0.3 and temperature_range([1.26, 0]) == 1.3


def prints_the_difference(result):
    other = result.rerun(week=[1, 9])
    return (
        result.variables["difference"] == 6.3
        and result.output.strip() == "6.3"
        and other.error is None
        and other.variables["difference"] == 8
        and other.output.strip() == "8"
    )
