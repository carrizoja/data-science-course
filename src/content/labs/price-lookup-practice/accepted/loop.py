prices = {"coffee": 3, "tea": 2, "cake": 4}

def find_price(prices, product):
    answer = 0
    for name in prices:
        if name == product:
            answer = prices[name]
    return answer

for product in ["tea", "juice"]:
    print(find_price(prices, product))
