def reads_products(result):
    again = result.rerun_with_files({"sales.csv": "product,units\nmilk,9\ntea,1\n"})
    return list(result.variables["df"]["product"]) == ["juice"] and list(again.variables["df"]["product"]) == ["milk"]
