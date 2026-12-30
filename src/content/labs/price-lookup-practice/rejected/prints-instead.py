prices = {"coffee": 3, "tea": 2, "cake": 4}

def find_price(prices, product):
    if product in prices:
        print(prices[product])
    else:
        print(0)

find_price(prices, "tea")
find_price(prices, "juice")
