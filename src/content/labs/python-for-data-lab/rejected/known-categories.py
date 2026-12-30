import csv

def clean_category(text):
    return text.strip().lower()

income = {"drink": 0, "food": 0, "gift": 0}
skipped = 0

with open("sales.csv") as file:
    for row in csv.DictReader(file):
        category = clean_category(row["category"])
        if row["units"] == "":
            skipped = skipped + 1
        elif category in income:
            income[category] = income[category] + int(row["units"]) * float(row["price"])

for category in income:
    print(f"{category}: {income[category]}")
print(f"skipped: {skipped}")
