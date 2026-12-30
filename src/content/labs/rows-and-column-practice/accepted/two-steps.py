import pandas as pd

students = pd.read_csv("students.csv")
group_b = students[students["group"] == "B"]
scores = group_b["score"]
average = scores.sum() / len(scores)

print(average)
