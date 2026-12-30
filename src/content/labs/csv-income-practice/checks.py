def calculates_the_income(result):
    return result.variables["income"] == 59.5


def prints_the_income(result):
    return result.output.strip() == "59.5"


def reads_the_file(result):
    other = result.rerun_with_files({"sales.csv": "product,price,units\nmilk,1.5,4\nbread,2.5,3\n"})
    return other.error is None and other.variables["income"] == 13.5 and other.output.strip() == "13.5"
