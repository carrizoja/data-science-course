import pandas as pd

products = pd.read_csv("products.csv")
products["income"] = [60, 90, 180, 45, 120, 70]
best = products.sort_values("income", ascending=False)

print(best.head(3))
