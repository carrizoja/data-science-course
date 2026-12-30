import pandas as pd

dishes = pd.read_csv("dishes.csv")
dishes.loc[dishes["dish"] == "ice cream", "price"] = 5
dishes.loc[dishes["dish"] == "cake", "price"] = 7

print(dishes)
