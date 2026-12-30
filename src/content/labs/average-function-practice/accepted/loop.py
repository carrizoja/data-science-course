scores = [8, 5, 10, 7]

def average(numbers):
    total = 0
    for number in numbers:
        total = total + number
    if len(numbers) > 0:
        return total / len(numbers)
    else:
        return 0

result = average(scores)
print(result)
