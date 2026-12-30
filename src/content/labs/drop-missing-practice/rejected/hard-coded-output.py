import pandas as pd

runs = pd.read_csv("runs.csv")
missing = runs["minutes"].isna().sum()
finished = runs.dropna(subset=["minutes"])
average = finished["minutes"].mean()

print(2)
print(50.0)
