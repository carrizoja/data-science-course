import csv

def clean_category(category):
    return category.strip().lower()

def add_income(totals, category, amount):
    if not category in totals:
        totals[category] = 0
    totals[category] = totals[category] + amount

def show_report(totals, missing):
    for name in totals:
        print(f"{name}: {round(totals[name], 2)}")
    print(f"skipped: {missing}")

income = {}
skipped = 0
with open("sales.csv") as file:
    for row in csv.DictReader(file):
        if not row["units"] == "":
            add_income(income, clean_category(row["category"]), int(row["units"]) * float(row["price"]))
        else:
            skipped = skipped + 1

show_report(income, skipped)
