import pandas as pd

runs = pd.read_csv("runs.csv")
has_no_minutes = runs["minutes"].isna()
missing = has_no_minutes.sum()
finished = runs[has_no_minutes == False]
average = finished["minutes"].mean()

print(missing)
print(average)
