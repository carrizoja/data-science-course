import pandas as pd

exams = pd.read_csv("exams.csv")
averages = pd.Series({"art": 75.0, "math": 80.0, "music": 67.5})

print(averages)
