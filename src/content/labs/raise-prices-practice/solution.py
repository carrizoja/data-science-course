import pandas as pd

dishes = pd.read_csv("dishes.csv")
is_dessert = dishes["kind"] == "dessert"
dishes.loc[is_dessert, "price"] = dishes.loc[is_dessert, "price"] + 1

print(dishes)
