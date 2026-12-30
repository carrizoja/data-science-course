def price_label(product, price):
    return product + " costs " + str(price) + " euros."

tea = price_label("Tea", 2)
cake = price_label("Cake", 4)
print(tea)
print(cake)
