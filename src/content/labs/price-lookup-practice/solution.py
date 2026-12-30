prices = {"coffee": 3, "tea": 2, "cake": 4}

def find_price(prices, product):
    if product in prices:
        return prices[product]
    return 0

print(find_price(prices, "tea"))
print(find_price(prices, "juice"))
