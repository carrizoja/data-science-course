def show_delivery(price, units):
    if price * units > 20:
        print("Free delivery")
    else:
        print("Delivery costs 5")

show_delivery(4, 3)
