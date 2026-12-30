line = "coffee,3,20"
parts = line.split(",")
print(f"{parts[0]}: {parts[1] * int(parts[2])}")
