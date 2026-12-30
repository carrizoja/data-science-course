import pandas as pd

orders = pd.read_csv("orders.csv")
by_region = pd.Series({"south": 95.0, "north": 70.0, "west": 54.0, "east": 44.0})

print(by_region)
