import pandas as pd

visits = pd.read_csv("visits.csv")
rows = len(visits)
first = visits.head(3)

print(first)
print(rows)
