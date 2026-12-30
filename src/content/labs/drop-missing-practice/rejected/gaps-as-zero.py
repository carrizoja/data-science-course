import pandas as pd

runs = pd.read_csv("runs.csv")
missing = runs["minutes"].isna().sum()
finished = runs
finished["minutes"] = finished["minutes"].fillna(0)
average = finished["minutes"].mean()

print(missing)
print(average)
