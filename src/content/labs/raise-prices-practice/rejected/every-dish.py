import pandas as pd

dishes = pd.read_csv("dishes.csv")
dishes["price"] = dishes["price"] + 1

print(dishes)
