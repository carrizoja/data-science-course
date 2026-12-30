sales = [
    {"product": "coffee", "price": 3, "units": 10},
    {"product": "tea", "price": 2, "units": 6},
    {"product": "cake", "price": 4, "units": 5},
]

def row_income(row):
    return row["price"] * row["units"]

incomes = []
for row in sales:
    incomes.append(row_income(row))

income = sum(incomes)
print(income)
