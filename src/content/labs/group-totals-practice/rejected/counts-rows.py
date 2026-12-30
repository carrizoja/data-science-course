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
        totals[category] = totals[category] + 1
    else:
        totals[category] = 1

print(totals)
