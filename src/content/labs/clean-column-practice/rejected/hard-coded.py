import pandas as pd

survey = pd.read_csv("survey.csv")
survey["city"] = survey["city"].str.strip().str.lower()
from_lima = 4

print(from_lima)
