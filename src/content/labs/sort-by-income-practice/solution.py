import pandas as pd

products = pd.read_csv("products.csv")
products["income"] = products["price"] * products["units"]
best = products.sort_values("income", ascending=False)

print(best.head(3))
