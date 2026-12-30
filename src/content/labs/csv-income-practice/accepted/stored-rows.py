import csv

def row_income(row):
    price = float(row["price"])
    units = float(row["units"])
    return price * units

incomes = []
with open("sales.csv") as file:
    for row in csv.DictReader(file):
        incomes.append(row_income(row))

income = sum(incomes)
print(income)
