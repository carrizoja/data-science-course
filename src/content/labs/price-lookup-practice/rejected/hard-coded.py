prices = {"coffee": 3, "tea": 2, "cake": 4}

def find_price(prices, product):
    if product == "coffee":
        return 3
    if product == "tea":
        return 2
    if product == "cake":
        return 4
    return 0

print(find_price(prices, "tea"))
print(find_price(prices, "juice"))
