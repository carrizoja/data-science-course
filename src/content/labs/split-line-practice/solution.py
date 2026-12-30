line = "coffee,3,20"

parts = line.split(",")
income = int(parts[1]) * int(parts[2])
print(f"{parts[0]}: {income}")
