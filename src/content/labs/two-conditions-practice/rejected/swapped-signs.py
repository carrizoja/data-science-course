import pandas as pd

flats = pd.read_csv("flats.csv")
central = flats[(flats["area"] == "center") | (flats["rent"] < 900)]
small = flats[(flats["rooms"] == 1) & (flats["rent"] < 650)]

print(len(central))
print(len(small))
