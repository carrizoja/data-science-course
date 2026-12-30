def returns_the_average(result):
    average = result.variables["average"]
    return average([2, 4]) == 3 and average([1, 2, 6, 11]) == 5


def handles_an_empty_list(result):
    return result.variables["average"]([]) == 0


def prints_the_average(result):
    other = result.rerun(scores=[1, 2])
    return (
        result.output.strip() == "7.5"
        and other.error is None
        and other.output.strip() == "1.5"
    )
