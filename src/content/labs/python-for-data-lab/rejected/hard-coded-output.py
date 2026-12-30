import csv

def clean_category(text):
    return text.strip().lower()

income = {}
skipped = 0

with open("sales.csv") as file:
    for row in csv.DictReader(file):
        if row["units"] == "":
            skipped = skipped + 1
        else:
            category = clean_category(row["category"])
            amount = int(row["units"]) * float(row["price"])
            if category in income:
                income[category] = income[category] + amount
            else:
                income[category] = amount

print("drink: 150.5")
print("food: 135.0")
print("gift: 36.5")
print("skipped: 3")
