import pandas as pd

flats = pd.read_csv("flats.csv")
central = pd.DataFrame({"flat": ["A1", "G7"]})
small = pd.DataFrame({"flat": ["C3", "D4", "F6"]})

print(len(central))
print(len(small))
