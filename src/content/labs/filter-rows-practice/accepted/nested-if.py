products = [
    {"product": "coffee", "category": "drink", "price": 3},
    {"product": "tea", "category": "drink", "price": 2},
    {"product": "cake", "category": "food", "price": 4},
    {"product": "cookie", "category": "food", "price": 1},
    {"product": "water", "category": "drink", "price": 1},
]

def cheap_drinks(table):
    drinks = []
    for row in table:
        if row["category"] == "drink":
            drinks.append(row)
    names = []
    for row in drinks:
        if not row["price"] >= 3:
            names.append(row["product"])
    return names

result = cheap_drinks(products)
print(result)
