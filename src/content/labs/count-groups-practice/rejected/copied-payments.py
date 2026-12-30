import pandas as pd

messages = pd.read_csv("messages.csv")
counts = messages["topic"].value_counts()
payments = 3

print(counts)
print(payments)
