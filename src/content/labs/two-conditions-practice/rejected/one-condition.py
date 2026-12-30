import pandas as pd

flats = pd.read_csv("flats.csv")
central = flats[flats["area"] == "center"]
small = flats[flats["rooms"] == 1]

print(len(central))
print(len(small))
