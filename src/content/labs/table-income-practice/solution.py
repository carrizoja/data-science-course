sales = [
    {"product": "coffee", "price": 3, "units": 10},
    {"product": "tea", "price": 2, "units": 6},
    {"product": "cake", "price": 4, "units": 5},
]

income = 0
for row in sales:
    income = income + row["price"] * row["units"]
print(income)
