import pandas as pd

parcels = pd.read_csv("parcels.csv")
parcels["insurance"].fillna(0)
parcels["total"] = parcels["price"] + parcels["insurance"]
income = parcels["total"].sum()

print(income)
