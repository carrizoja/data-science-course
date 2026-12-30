import pandas as pd

survey = pd.read_csv("survey.csv")
survey["city"] = survey["city"].str.strip().str.lower()
from_lima = (survey["city"] == "lima").sum()

print(from_lima)
