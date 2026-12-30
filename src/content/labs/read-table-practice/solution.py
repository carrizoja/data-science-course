import pandas as pd

visits = pd.read_csv("visits.csv")
rows = visits.shape[0]

print(visits.head(3))
print(rows)
