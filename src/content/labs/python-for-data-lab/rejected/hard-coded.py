import csv

def clean_category(text):
    return text.strip().lower()

income = {"drink": 150.5, "food": 135.0, "gift": 36.5}
skipped = 3

for category in income:
    print(f"{category}: {income[category]}")
print(f"skipped: {skipped}")
