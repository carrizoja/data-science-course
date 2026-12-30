item = "Tea"
cost = 2

def price_label(product, price):
    return product + " costs " + str(price) + " euros."

label = price_label(item, cost)
print(label)
