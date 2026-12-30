import pandas as pd

df = pd.read_csv("sales.csv")
total = df["units"].sum()
