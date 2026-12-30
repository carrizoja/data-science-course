import pandas as pd

messages = pd.read_csv("messages.csv")
counts = messages["topic"].value_counts()
print(counts)

payments = counts["payment"]
print(payments)
