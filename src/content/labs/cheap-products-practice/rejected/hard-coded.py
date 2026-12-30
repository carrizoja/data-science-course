import pandas as pd

hotels = pd.read_csv("hotels.csv")
cheap = pd.DataFrame({"name": ["Old Mill", "Garden", "The Corner"], "price": [60, 72, 45]})

print(cheap[["name", "price"]])
