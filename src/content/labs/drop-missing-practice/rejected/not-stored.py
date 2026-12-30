import pandas as pd

runs = pd.read_csv("runs.csv")
missing = runs["minutes"].isna().sum()
runs.dropna(subset=["minutes"])
finished = runs
average = finished["minutes"].mean()

print(missing)
print(average)
