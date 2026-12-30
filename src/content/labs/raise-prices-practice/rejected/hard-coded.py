import pandas as pd

dishes = pd.read_csv("dishes.csv")
dishes["price"] = [5, 11, 5, 18, 7, 7]

print(dishes)
