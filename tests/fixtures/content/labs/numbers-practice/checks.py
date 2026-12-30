def prints_total(result):
    return result.output.strip() == "468"


def uses_file(result):
    return result.rerun_with_files({"sales.csv": "product,units\nmilk,2\nmilk,5\n"}).output.strip() == "7"
