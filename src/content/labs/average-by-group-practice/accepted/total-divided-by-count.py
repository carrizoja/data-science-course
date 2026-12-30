import pandas as pd

exams = pd.read_csv("exams.csv")
scores = exams.groupby("course")["score"]
averages = scores.sum() / scores.count()

print(averages)
