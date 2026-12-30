import csv

total = 0
with open("sales.csv") as file:
    for row in csv.DictReader(file):
        total = total + int(row["units"])
print(total)
