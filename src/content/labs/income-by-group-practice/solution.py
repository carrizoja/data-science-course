import pandas as pd

orders = pd.read_csv("orders.csv")
orders["income"] = orders["units"] * orders["price"]
totals = orders.groupby("region")["income"].sum()
by_region = totals.sort_values(ascending=False)

print(by_region)
