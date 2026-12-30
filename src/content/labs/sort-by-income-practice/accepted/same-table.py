import pandas as pd

products = pd.read_csv("products.csv")
products["income"] = products["units"] * products["price"]
products = products.sort_values("income", ascending=False)
best = products
top = best.head(3)

print(top)
