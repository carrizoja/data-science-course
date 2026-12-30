scores = [8, 5, 10, 7]

def average(numbers):
    if len(numbers) == 0:
        print(0)
    else:
        print(sum(numbers) / len(numbers))

average(scores)
