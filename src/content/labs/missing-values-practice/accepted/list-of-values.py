import csv

def average_of(numbers):
    return sum(numbers) / len(numbers)

values = []
with open("rain.csv") as file:
    for row in csv.DictReader(file):
        if not row["rain"] == "":
            values.append(float(row["rain"]))

average = average_of(values)
print(average)
