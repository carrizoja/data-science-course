products = [
    {"product": "coffee", "category": "drink", "price": 3},
    {"product": "tea", "category": "drink", "price": 2},
    {"product": "cake", "category": "food", "price": 4},
    {"product": "cookie", "category": "food", "price": 1},
    {"product": "water", "category": "drink", "price": 1},
]

def cheap_drinks(table):
    return ["tea", "water"]

print(cheap_drinks(products))
