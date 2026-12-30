line = "coffee,3,20"
parts = line.split(",")
print(f"coffee: {int(parts[1]) * int(parts[2])}")
