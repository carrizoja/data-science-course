import pandas as pd

trips = pd.read_csv("trips.csv")

missing = trips["minutes"].isna().sum()
trips.dropna(subset=["minutes"])
known = trips

known["price_per_minute"] = known["price"] / known["minutes"]

averages = known.groupby("station")["minutes"].mean()
by_station = averages.sort_values(ascending=False)

print(missing)
print(by_station)
