import csv

def clean_category(text):
    text = text.lower()
    return text.strip()

rows = []
with open("sales.csv") as file:
    for row in csv.DictReader(file):
        rows.append(row)

complete = []
for row in rows:
    if row["units"] != "":
        complete.append(row)
skipped = len(rows) - len(complete)

income = {}
for row in complete:
    income[clean_category(row["category"])] = 0
for row in complete:
    category = clean_category(row["category"])
    income[category] = income[category] + float(row["units"]) * float(row["price"])

for category in income:
    print(category + ": " + str(income[category]))
print("skipped:", skipped)
