import pandas as pd

products = pd.read_csv("products.csv")
products["income"] = products["price"] * products["units"]
products.sort_values("income", ascending=False)
best = products

print(best.head(3))
