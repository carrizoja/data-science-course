import pandas as pd

students = pd.read_csv("students.csv")
scores = pd.Series([70, 85, 91])
average = scores.mean()

print(average)
