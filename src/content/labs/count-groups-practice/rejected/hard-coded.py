import pandas as pd

messages = pd.read_csv("messages.csv")
counts = pd.Series({"delivery": 4, "payment": 3, "returns": 2})
payments = counts["payment"]

print(counts)
print(payments)
