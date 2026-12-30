sales = [
    {"product": "coffee", "category": "drink", "units": 10},
    {"product": "cake", "category": "food", "units": 5},
    {"product": "tea", "category": "drink", "units": 6},
    {"product": "mug", "category": "gift", "units": 2},
    {"product": "cookie", "category": "food", "units": 8},
]

totals = {}
for row in sales:
    category = row["category"]
    if category in totals:
        totals[category] = totals[category] + row["units"]
    else:
        totals[category] = row["units"]

print(totals)
