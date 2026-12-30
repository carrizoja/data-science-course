def show_delivery(price, units):
    total = price * units
    if total >= 20:
        print("Free delivery")
    else:
        print("Delivery costs 5")

show_delivery(4, 3)
