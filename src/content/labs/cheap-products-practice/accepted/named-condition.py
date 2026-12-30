import pandas as pd

hotels = pd.read_csv("hotels.csv")
is_cheap = hotels["price"] < 80
cheap = hotels.loc[is_cheap]
columns = ["name", "price"]

print(cheap[columns])
