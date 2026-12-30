import pandas as pd

runs = pd.read_csv("runs.csv")
finished = runs.dropna(subset=["minutes"])
missing = len(runs) - len(finished)
average = finished["minutes"].sum() / len(finished)

print(missing)
print(average)
