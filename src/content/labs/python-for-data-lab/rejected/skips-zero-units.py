import csv

def clean_category(text):
    return text.strip().lower()

income = {}
skipped = 0

with open("sales.csv") as file:
    for row in csv.DictReader(file):
        if row["units"] == "" or row["units"] == "0":
            skipped = skipped + 1
        else:
            category = clean_category(row["category"])
            amount = int(row["units"]) * float(row["price"])
            if category in income:
                income[category] = income[category] + amount
            else:
                income[category] = amount

for category in income:
    print(f"{category}: {income[category]}")
print(f"skipped: {skipped}")
