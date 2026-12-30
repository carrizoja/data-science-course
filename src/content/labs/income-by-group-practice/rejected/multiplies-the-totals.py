import pandas as pd

orders = pd.read_csv("orders.csv")
units = orders.groupby("region")["units"].sum()
prices = orders.groupby("region")["price"].sum()
by_region = (units * prices).sort_values(ascending=False)

print(by_region)
