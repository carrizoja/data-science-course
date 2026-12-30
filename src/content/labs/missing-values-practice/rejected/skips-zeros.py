import csv

total = 0
days = 0
with open("rain.csv") as file:
    for row in csv.DictReader(file):
        if row["rain"] != "" and row["rain"] != "0":
            total = total + int(row["rain"])
            days = days + 1

average = total / days
print(average)
