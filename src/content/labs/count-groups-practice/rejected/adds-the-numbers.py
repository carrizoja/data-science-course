import pandas as pd

messages = pd.read_csv("messages.csv")
counts = messages.groupby("topic")["message"].sum()
payments = counts["payment"]

print(counts)
print(payments)
