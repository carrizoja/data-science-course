import pandas as pd

exams = pd.read_csv("exams.csv")
averages = exams.groupby("course")[["score"]].mean()

print(averages)
