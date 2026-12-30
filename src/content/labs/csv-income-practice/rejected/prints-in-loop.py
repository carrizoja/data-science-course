import csv

income = 0
with open("sales.csv") as file:
    for row in csv.DictReader(file):
        income = income + float(row["price"]) * int(row["units"])
        print(income)
