total = 0
for line in open("sales.csv").read().splitlines()[1:]:
    total += int(line.split(",")[1])
print(total)
