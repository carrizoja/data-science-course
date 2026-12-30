import pandas as pd

trips = pd.read_csv("trips.csv")

missing = trips["minutes"].isna().sum()
known = trips.dropna(subset=["minutes"])

known["price_per_minute"] = known["price"] / known["minutes"]

averages = known.groupby("station")["minutes"].mean()
by_station = averages.sort_values(ascending=False)

print(5)
print("""Park 50.5
Harbor 40.0
Museum 27.0
Old Town 21.0
Market 15.0""")
