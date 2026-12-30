import pandas as pd

students = pd.read_csv("students.csv")
scores = students.loc[students["group"] == "B", "score"]
average = scores.mean()

print(average)
