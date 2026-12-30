import pandas as pd

hotels = pd.read_csv("hotels.csv")
cheap = hotels[hotels["price"] <= 80]

print(cheap[["name", "price"]])
