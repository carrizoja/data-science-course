import pandas as pd

orders = pd.read_csv("orders.csv")
orders["income"] = orders["units"] * orders["price"]
by_region = orders.groupby("region")["income"].sum()

print(by_region)
