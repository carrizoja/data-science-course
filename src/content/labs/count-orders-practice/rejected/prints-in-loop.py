orders = ["coffee", "tea", "coffee", "juice", "tea", "coffee"]
counts = {}

for drink in orders:
    if drink in counts:
        counts[drink] = counts[drink] + 1
    else:
        counts[drink] = 1
    print(counts)
