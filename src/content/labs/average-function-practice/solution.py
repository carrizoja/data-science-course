scores = [8, 5, 10, 7]

def average(numbers):
    if len(numbers) == 0:
        return 0
    return sum(numbers) / len(numbers)

print(average(scores))
