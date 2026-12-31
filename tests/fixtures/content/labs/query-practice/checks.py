OTHER = {"orders.csv": "order_id,customer_id,total\n1,2,5\n2,2,5\n"}


def counts_orders(result):
    return same_rows(result, [("Ana", 15), ("Luis", 0), ("Eva", 15)])


def works_with_other_rows(result):
    return same_rows(result.rerun_with_files(OTHER), [("Ana", 0), ("Luis", 2), ("Eva", 0)])
