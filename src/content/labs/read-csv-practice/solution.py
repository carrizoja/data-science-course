import csv

with open("cities.csv") as file:
    for row in csv.DictReader(file):
        print(row["city"])
