import csv

rows = []
with open("cities.csv") as file:
    for row in csv.DictReader(file):
        rows.append(row)
print(rows[0]["city"])
