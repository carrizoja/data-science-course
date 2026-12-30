sales = [
    {"product": "coffee", "price": 3, "units": 10},
    {"product": "tea", "price": 2, "units": 6},
    {"product": "cake", "price": 4, "units": 5},
]

income = 0
for number in [0, 1, 2]:
    income = income + sales[number]["price"] * sales[number]["units"]
print(income)
