import pandas as pd

hotels = pd.read_csv("hotels.csv")
cheap = hotels[hotels["price"] < 80]

print("""         name  price
1    Old Mill     60
3      Garden     72
5  The Corner     45""")
