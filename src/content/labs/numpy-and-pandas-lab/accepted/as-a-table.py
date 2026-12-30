import pandas as pd

trips = pd.read_csv("trips.csv")

has_minutes = trips["minutes"] > 0
known = trips[has_minutes]
missing = len(trips) - len(known)
known["price_per_minute"] = known["price"] / known["minutes"]

by_station = known.groupby("station")[["minutes"]].mean()
by_station = by_station.sort_values("minutes", ascending=False)

print(missing)
print(by_station)
