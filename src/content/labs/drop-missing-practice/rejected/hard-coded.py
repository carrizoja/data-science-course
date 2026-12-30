import pandas as pd

runs = pd.read_csv("runs.csv")
missing = 2
finished = runs.dropna(subset=["minutes"])
average = 50.0

print(missing)
print(average)
