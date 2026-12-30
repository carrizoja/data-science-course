sales = [
    {"product": "coffee", "category": "drink", "units": 10},
    {"product": "cake", "category": "food", "units": 5},
    {"product": "tea", "category": "drink", "units": 6},
    {"product": "mug", "category": "gift", "units": 2},
    {"product": "cookie", "category": "food", "units": 8},
]

totals = {"drink": 0, "food": 0, "gift": 0}
for row in sales:
    if row["category"] in totals:
        totals[row["category"]] = totals[row["category"]] + row["units"]

print(totals)
