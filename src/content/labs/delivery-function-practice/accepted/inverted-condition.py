def show_delivery(price, units):
    if price * units < 20:
        print("Delivery costs 5")
    else:
        print("Free delivery")

price = 4
units = 3
show_delivery(price, units)
