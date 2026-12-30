import csv

total = 0
days = 0
with open("rain.csv") as file:
    for row in csv.DictReader(file):
        days = days + 1
        if row["rain"] != "":
            total = total + int(row["rain"])

average = total / days
print(average)
