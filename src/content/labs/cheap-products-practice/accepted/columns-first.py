import pandas as pd

hotels = pd.read_csv("hotels.csv")
cheap = hotels[["name", "price"]]
cheap = cheap[cheap["price"] < 80]

print(cheap)
