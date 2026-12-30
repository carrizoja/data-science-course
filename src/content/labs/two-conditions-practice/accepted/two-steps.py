import pandas as pd

flats = pd.read_csv("flats.csv")
central = flats[flats["area"] == "center"]
central = central[central["rent"] < 900]
one_room = flats["rooms"] == 1
low_rent = flats["rent"] < 650
small = flats[one_room | low_rent]

print(central.shape[0])
print(small.shape[0])
