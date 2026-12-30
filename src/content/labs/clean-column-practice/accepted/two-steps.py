import pandas as pd

survey = pd.read_csv("survey.csv")
survey["city"] = survey["city"].str.lower()
survey["city"] = survey["city"].str.strip()
from_lima = len(survey[survey["city"] == "lima"])

print(from_lima)
