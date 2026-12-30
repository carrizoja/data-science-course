import pandas as pd

df = pd.read_csv("sales.csv").dropna()
total = sum(df["units"])
