import pandas as pd

messages = pd.read_csv("messages.csv")
counts = messages.groupby("topic")["message"].count()
payments = (messages["topic"] == "payment").sum()

print(counts)
print(payments)
