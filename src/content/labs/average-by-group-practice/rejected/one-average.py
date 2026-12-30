import pandas as pd

exams = pd.read_csv("exams.csv")
averages = exams["score"].mean()

print(averages)
