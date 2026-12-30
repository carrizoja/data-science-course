import pandas as pd

dishes = pd.read_csv("dishes.csv")
dishes[dishes["kind"] == "dessert"]["price"] = dishes["price"] + 1

print(dishes)
