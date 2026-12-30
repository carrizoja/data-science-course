import csv

rows = []
with open("cities.csv") as file:
    for row in csv.DictReader(file):
        rows.append(row)

for row in rows:
    print(row["city"])
