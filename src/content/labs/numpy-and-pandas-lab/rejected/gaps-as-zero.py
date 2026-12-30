import pandas as pd

trips = pd.read_csv("trips.csv")

missing = trips["minutes"].isna().sum()
known = trips
known["minutes"] = known["minutes"].fillna(0)

known["price_per_minute"] = known["price"] / known["minutes"]

averages = known.groupby("station")["minutes"].mean()
by_station = averages.sort_values(ascending=False)

print(missing)
print(by_station)
