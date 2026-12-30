import pandas as pd

dishes = pd.read_csv("dishes.csv")
dishes["price"] = dishes["price"] + (dishes["kind"] == "dessert") * 1

print(dishes)
