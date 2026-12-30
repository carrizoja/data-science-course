orders = ["coffee", "tea", "coffee", "juice", "tea", "coffee"]

def count(items):
    result = {}
    for item in items:
        result[item] = 0
    for item in items:
        result[item] = result[item] + 1
    return result

counts = count(orders)
print(counts)
