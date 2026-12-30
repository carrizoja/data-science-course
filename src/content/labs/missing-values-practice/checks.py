def calculates_the_average(result):
    return result.variables["average"] == 7


def counts_days_with_zero(result):
    other = result.rerun_with_files({"rain.csv": "day,rain\nMonday,0\nTuesday,8\nWednesday,\nThursday,1\n"})
    return other.error is None and other.variables["average"] == 3


def prints_the_average(result):
    return result.output.strip() == "7.0"


def reads_the_file(result):
    other = result.rerun_with_files({"rain.csv": "day,rain\nMonday,\nTuesday,2\nWednesday,9\n"})
    return other.error is None and other.variables["average"] == 5.5 and other.output.strip() == "5.5"
