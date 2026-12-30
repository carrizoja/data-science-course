import pandas as pd

orders = pd.read_csv("orders.csv")
orders["income"] = orders["price"] * orders["units"]
by_region = orders.groupby("region")[["income"]].sum()
by_region = by_region.sort_values("income", ascending=False)

print(by_region)
