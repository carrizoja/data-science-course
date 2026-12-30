import pandas as pd

students = pd.read_csv("students.csv")
scores = students["score"]
average = scores.mean()

print(average)
