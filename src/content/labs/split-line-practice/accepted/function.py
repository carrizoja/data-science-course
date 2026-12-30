line = "coffee,3,20"

def summary(text):
    parts = text.split(",")
    product = parts[0]
    price = float(parts[1])
    units = float(parts[2])
    return product + ": " + str(round(price * units))

print(summary(line))
