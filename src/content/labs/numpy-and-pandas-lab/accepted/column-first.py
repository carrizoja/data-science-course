import pandas as pd

trips = pd.read_csv("trips.csv")

trips["price_per_minute"] = trips["price"] / trips["minutes"]
known = trips.dropna()
missing = trips["minutes"].isna().sum()

minutes = known.groupby("station")["minutes"]
by_station = (minutes.sum() / minutes.count()).sort_values(ascending=False)

print(missing)
print(by_station)
