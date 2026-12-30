def calculates_total(result):
    again = result.rerun_with_files({"sales.csv": "product,units,price\nmilk,2,1\n"})
    return result.variables["total"] == 7 and again.variables["total"] == 2
