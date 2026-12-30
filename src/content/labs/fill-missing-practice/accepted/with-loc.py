import pandas as pd

parcels = pd.read_csv("parcels.csv")
parcels.loc[parcels["insurance"].isna(), "insurance"] = 0
parcels["total"] = parcels["insurance"] + parcels["price"]
income = sum(parcels["total"])

print(income)
