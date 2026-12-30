import csv

income = 0

with open("sales.csv") as file:
    for row in csv.DictReader(file):
        price = float(row["price"])
        units = int(row["units"])
        income = income + price * units

print(income)
