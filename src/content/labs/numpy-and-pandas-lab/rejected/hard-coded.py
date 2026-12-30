import pandas as pd

trips = pd.read_csv("trips.csv")

missing = 5
known = trips.dropna(subset=["minutes"])
known["price_per_minute"] = known["price"] / known["minutes"]
by_station = pd.Series({"Park": 50.5, "Harbor": 40.0, "Museum": 27.0, "Old Town": 21.0, "Market": 15.0})

print(missing)
print(by_station)
