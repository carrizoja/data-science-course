orders = ["coffee", "tea", "coffee", "juice", "tea", "coffee"]
counts = {"coffee": 0, "tea": 0, "juice": 0}

for drink in orders:
    if drink in counts:
        counts[drink] = counts[drink] + 1

print(counts)
