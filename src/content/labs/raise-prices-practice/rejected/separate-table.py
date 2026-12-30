import pandas as pd

dishes = pd.read_csv("dishes.csv")
desserts = dishes[dishes["kind"] == "dessert"]
desserts = desserts["price"] + 1

print(dishes)
